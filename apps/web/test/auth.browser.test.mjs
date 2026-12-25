import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readdir, access, rm, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Browser-only API fixtures. Production bundles never import this file.
// Use the Chrome DevTools Protocol through Node's built-in WebSocket to avoid
// downloading a browser or adding another test framework to the application.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
async function browserPath() {
  if (process.env.AIVO_TEST_CHROME) return process.env.AIVO_TEST_CHROME;
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  const cache = path.join(homedir(), "Library/Caches/ms-playwright");
  for (const name of await readdir(cache).catch(() => []))
    if (name.startsWith("chromium-")) {
      candidates.push(
        path.join(
          cache,
          name,
          "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
        ),
      );
    }
  for (const candidate of candidates) {
    try {
      await access(candidate);
      return candidate;
    } catch {}
  }
  return null;
}
async function waitFor(check, label, timeout = 15_000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  throw new Error(`Timed out: ${label}`);
}
async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  socket.addEventListener("message", (event) => {
    const value = JSON.parse(event.data);
    if (value.id) {
      const handler = pending.get(value.id);
      pending.delete(value.id);
      if (value.error) handler?.reject(new Error(JSON.stringify(value.error)));
      else handler?.resolve(value.result);
    } else for (const fn of listeners.get(value.method) || []) fn(value.params);
  });
  return {
    async send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const key = ++id;
        pending.set(key, { resolve, reject });
        socket.send(JSON.stringify({ id: key, method, params }));
      });
    },
    on(method, fn) {
      listeners.set(method, [...(listeners.get(method) || []), fn]);
    },
    close() {
      socket.close();
    },
  };
}

test(
  "landing navigation and responsive previews preserve the complete OTP flow at /login",
  { timeout: 90_000 },
  async (t) => {
    const executable = await browserPath();
    if (!executable) {
      t.skip("Set AIVO_TEST_CHROME to a local Chromium executable.");
      return;
    }
    const profile = await mkdtemp(path.join(tmpdir(), "aivo-auth-browser-"));
    const server = spawn(
      process.execPath,
      [
        path.join(root, "node_modules/vite/bin/vite.js"),
        "--host",
        "127.0.0.1",
        "--port",
        "5178",
        "--strictPort",
        "--bypass-lock",
      ],
      { cwd: root, stdio: "pipe" },
    );
    const browser = spawn(
      executable,
      [
        "--headless",
        "--no-first-run",
        "--no-default-browser-check",
        "--remote-debugging-port=0",
        `--user-data-dir=${profile}`,
        "about:blank",
      ],
      { stdio: "pipe" },
    );
    let cdp;
    let serverLog = "";
    server.stderr.on("data", (data) => {
      serverLog += data;
    });
    try {
      let debugURL = "";
      browser.stderr.on("data", (data) => {
        debugURL += data;
      });
      await waitFor(
        () => debugURL.includes("DevTools listening on "),
        "Chromium startup",
      );
      const wsURL = debugURL.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1];
      const port = new URL(wsURL).port;
      await waitFor(async () => {
        try {
          return (await fetch("http://127.0.0.1:5178")).ok;
        } catch {
          return false;
        }
      }, `Vite startup: ${serverLog}`);
      const target = await (
        await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, {
          method: "PUT",
        })
      ).json();
      cdp = await connect(target.webSocketDebuggerUrl);
      const evaluate = async (expression) => {
        const result = await cdp.send("Runtime.evaluate", {
          expression,
          returnByValue: true,
          awaitPromise: true,
        });
        if (result.exceptionDetails)
          throw new Error(result.exceptionDetails.text);
        return result.result.value;
      };
      const text = () => evaluate("document.body.innerText");
      const click = async (label) => {
        assert(
          await evaluate(
            `(() => { const button = [...document.querySelectorAll('button')].find(el => el.textContent === ${JSON.stringify(label)}); if (!button || button.disabled) return false; button.click(); return true; })()`,
          ),
          `Clickable button: ${label}`,
        );
      };
      const fill = (selector, value) =>
        evaluate(
          `(() => { const el = document.querySelector(${JSON.stringify(selector)}); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, ${JSON.stringify(value)}); el.dispatchEvent(new Event('input', { bubbles: true })); })()`,
        );
      let signedIn = false;
      let completed = false;
      let failSend = true;
      let failSession = true;
      let apiRequests = 0;
      let sendCount = 0;
      let lastEmail = "";
      const errors = [];
      const user = {
        id: "browser-test-user",
        email: "person@example.com",
        name: "",
        emailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        image: null,
      };
      cdp.on("Runtime.exceptionThrown", (value) =>
        errors.push(value.exceptionDetails.text),
      );
      cdp.on("Fetch.requestPaused", async ({ requestId, request }) => {
        apiRequests++;
        const url = new URL(request.url);
        let status = 200;
        let body = {};
        if (url.pathname.endsWith("/get-session") && failSession) {
          status = 503;
          body = { message: "auth not configured" };
        } else if (url.pathname.endsWith("/get-session"))
          body = signedIn
            ? {
                user,
                session: {
                  id: "browser-session",
                  userId: user.id,
                  token: "browser-test-only",
                  expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
                  createdAt: user.createdAt,
                  updatedAt: user.updatedAt,
                },
              }
            : null;
        else if (url.pathname.endsWith("/send-verification-otp")) {
          sendCount++;
          lastEmail = JSON.parse(request.postData).email;
          if (failSend) {
            status = 503;
            body = { message: "provider internals must stay hidden" };
          } else body = { success: true };
        } else if (url.pathname.endsWith("/sign-in/email-otp")) {
          if (JSON.parse(request.postData).otp !== "123456") {
            status = 400;
            body = { code: "INVALID_OTP", message: "invalid" };
          } else {
            signedIn = true;
            body = { token: "browser-test-only", user };
          }
        } else if (url.pathname.endsWith("/auth/me")) {
          status = signedIn ? 200 : 401;
          body = signedIn
            ? {
                user: {
                  id: user.id,
                  email: user.email,
                  displayName: "",
                  emailVerified: true,
                },
                onboarding: { completed },
              }
            : {};
        } else if (url.pathname.endsWith("/onboarding/complete")) {
          completed = true;
          body = { onboarding: { completed: true } };
        } else if (url.pathname.endsWith("/sign-out")) {
          signedIn = false;
          body = { success: true };
        } else {
          status = 404;
        }
        await cdp.send("Fetch.fulfillRequest", {
          requestId,
          responseCode: status,
          responseHeaders: [
            { name: "Content-Type", value: "application/json" },
          ],
          body: Buffer.from(JSON.stringify(body)).toString("base64"),
        });
      });
      await cdp.send("Runtime.enable");
      await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*/api/*" }] });
      await cdp.send("Page.enable");
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 1440,
        height: 1000,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await cdp.send("Page.navigate", { url: "http://127.0.0.1:5178" });
      await waitFor(
        async () =>
          (await text()).includes(
            "Your Personal AI Fitness Coach. Built Around You.",
          ),
        "public Stitch landing page",
      );
      assert.equal(
        apiRequests,
        0,
        "landing page must not request a session or send credentials",
      );
      assert.equal(
        await evaluate('Boolean(document.querySelector(".auth-card"))'),
        false,
      );
      assert.equal(
        await evaluate('document.querySelectorAll(".landing-page h1").length'),
        1,
      );
      assert(
        await evaluate(
          '["features","how-it-works","ai-coach","nutrition","faq","cta"].every(id => document.getElementById(id))',
        ),
        "all landing sections render",
      );
      assert((await text()).includes("Illustrative product previews"));
      const style = (selector, property) =>
        evaluate(
          `getComputedStyle(document.querySelector(${JSON.stringify(selector)}))[${JSON.stringify(property)}]`,
        );
      assert.equal(
        await style(".lp-feature-card", "borderRadius"),
        "12px",
        "Tailwind generates card radii",
      );
      assert.equal(
        await style(".lp-nav-cta", "minHeight"),
        "42px",
        "compact header CTA overrides the shared button size",
      );
      assert.equal(
        await style(".lp-phone-showcase", "paddingTop"),
        "14px",
        "showcase phone overrides shared phone padding",
      );
      assert.equal(
        await style(".lp-phone-showcase", "backgroundColor"),
        "rgb(26, 28, 31)",
      );
      assert.equal(
        await style(".lp-button-primary", "backgroundColor"),
        "rgb(255, 107, 0)",
      );
      assert.equal(
        await style(".landing-page h1", "fontFamily"),
        "Manrope, sans-serif",
      );
      await evaluate("document.fonts.ready");
      assert(
        await evaluate(
          '[...document.querySelectorAll(".landing-page a")].every(a => a.getAttribute("href") && a.getAttribute("href") !== "#")',
        ),
        "no placeholder links",
      );
      await evaluate(
        'document.getElementById("landing-faq-question-1").click()',
      );
      assert.equal(
        await evaluate(
          'document.getElementById("landing-faq-question-1").getAttribute("aria-expanded")',
        ),
        "true",
      );
      assert.equal(
        await evaluate(
          'document.getElementById("landing-faq-answer-1").hidden',
        ),
        false,
      );
      await evaluate(
        'document.querySelector("[data-preview-action=breakfast]").click()',
      );
      assert(
        await evaluate(
          'document.getElementById("planner-preview-detail").textContent.includes("Breakfast")',
        ),
      );
      await waitFor(
        () =>
          evaluate(
            '[...document.querySelectorAll(".landing-page img")].filter(img => img.loading !== "lazy").every(img => img.complete && img.naturalWidth > 0)',
          ),
        "landing hero assets",
      );
      // Exercise lazy images before capturing the complete design.
      for (const id of ["ai-coach", "nutrition"]) {
        await evaluate(
          `document.getElementById('${id}').scrollIntoView({ behavior: 'instant' })`,
        );
      }
      await waitFor(
        () =>
          evaluate(
            '[...document.querySelectorAll(".landing-page img")].every(img => img.complete && img.naturalWidth > 0)',
          ),
        "all self-hosted landing images",
      );
      await evaluate('window.scrollTo({ top: 0, behavior: "instant" })');
      if (process.env.AIVO_LANDING_SCREENSHOTS) {
        const image = await cdp.send("Page.captureScreenshot", {
          format: "png",
          captureBeyondViewport: true,
        });
        await writeFile(
          path.join(
            process.env.AIVO_LANDING_SCREENSHOTS,
            "landing-desktop.png",
          ),
          Buffer.from(image.data, "base64"),
        );
      }
      for (const width of [1024, 900, 768, 320, 390]) {
        await cdp.send("Emulation.setDeviceMetricsOverride", {
          width,
          height: 844,
          deviceScaleFactor: 1,
          mobile: true,
        });
        assert(
          await evaluate(
            "document.documentElement.scrollWidth <= window.innerWidth",
          ),
          `landing fits ${width}px viewport`,
        );
      }
      await evaluate('document.getElementById("landing-menu-toggle").click()');
      await evaluate(
        'document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))',
      );
      assert.equal(
        await evaluate("document.activeElement.id"),
        "landing-menu-toggle",
        "Escape returns focus to the menu trigger",
      );
      assert.equal(
        await evaluate('document.getElementById("landing-mobile-nav").hidden'),
        true,
      );
      await evaluate('document.getElementById("landing-menu-toggle").click()');
      assert.equal(
        await evaluate(
          'document.getElementById("landing-menu-toggle").getAttribute("aria-expanded")',
        ),
        "true",
      );
      await evaluate(
        `document.querySelector('#landing-mobile-nav a[href="#nutrition"]').click()`,
      );
      assert.equal(
        await evaluate(
          'document.getElementById("landing-menu-toggle").getAttribute("aria-expanded")',
        ),
        "false",
      );
      if (process.env.AIVO_LANDING_SCREENSHOTS) {
        await evaluate('window.scrollTo({ top: 0, behavior: "instant" })');
        const image = await cdp.send("Page.captureScreenshot", {
          format: "png",
        });
        await writeFile(
          path.join(process.env.AIVO_LANDING_SCREENSHOTS, "landing-mobile.png"),
          Buffer.from(image.data, "base64"),
        );
      }
      await evaluate(
        `document.querySelector('.landing-hero a[href="/login"]').click()`,
      );
      await waitFor(
        async () => (await text()).includes("Welcome back"),
        "signed-out screen",
      );
      assert.equal(
        await evaluate('!!document.querySelector(".counter")'),
        false,
        "protected home is not rendered",
      );
      assert(
        await evaluate(
          '[...document.querySelectorAll(".auth-social")].length === 2 && [...document.querySelectorAll(".auth-social")].every(el => el.disabled)',
        ),
        "Stitch provider rows do not promise unconfigured sign-in",
      );
      assert.equal(await style(".auth-card", "borderRadius"), "12px");
      assert.equal(
        await style('.auth-card button[type="submit"]', "fontSize"),
        "14px",
      );
      assert.equal(
        await style('.auth-card button[type="submit"]', "fontWeight"),
        "600",
      );
      assert.equal(
        await style(".auth-social", "backgroundColor"),
        "rgb(12, 14, 17)",
      );
      assert.equal(
        await style('.auth-card button[type="submit"]', "backgroundColor"),
        "rgb(255, 107, 0)",
      );
      if (process.env.AIVO_LANDING_SCREENSHOTS) {
        await evaluate("document.fonts.ready");
        const image = await cdp.send("Page.captureScreenshot", {
          format: "png",
          captureBeyondViewport: true,
        });
        await writeFile(
          path.join(process.env.AIVO_LANDING_SCREENSHOTS, "login-mobile.png"),
          Buffer.from(image.data, "base64"),
        );
      }
      failSession = false;
      await fill("#auth-email", "Person@Example.com");
      await click("Send OTP");
      await waitFor(
        async () =>
          (await text()).includes("Sign-in is temporarily unavailable"),
        "safe send failure",
      );
      assert(!(await text()).includes("provider internals"));
      failSend = false;
      await click("Send OTP");
      await waitFor(
        async () => (await text()).includes("Check your email"),
        "OTP step",
      );
      assert.equal(lastEmail, "person@example.com");
      assert.equal(sendCount, 2);
      assert(
        await evaluate(
          '[...document.querySelectorAll("button")].some(el => el.textContent.startsWith("Resend code in") && el.disabled)',
        ),
        "resend is disabled during cooldown",
      );
      await fill("#auth-code", "000000");
      await click("Verify and continue");
      await waitFor(
        async () => (await text()).includes("The code is invalid or expired"),
        "invalid-code error",
      );
      await fill("#auth-code", "123456");
      await click("Verify and continue");
      await waitFor(
        async () => (await text()).includes("Continue to AIVO"),
        "onboarding",
      );
      await click("Continue to AIVO");
      await waitFor(
        async () => (await text()).includes("Signed in as"),
        "signed-in home",
      );
      await click("Count is 0");
      await waitFor(
        async () => (await text()).includes("Count is 1"),
        "existing counter still works",
      );
      await cdp.send("Page.reload");
      await waitFor(
        async () => (await text()).includes("Signed in as"),
        "session restoration",
      );
      await click("Sign out");
      await waitFor(
        async () => (await text()).includes("Welcome back"),
        "logout",
      );
      assert.equal(
        await evaluate('!!document.querySelector(".counter")'),
        false,
      );
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 390,
        height: 844,
        deviceScaleFactor: 1,
        mobile: true,
      });
      assert(
        await evaluate(
          "document.documentElement.scrollWidth <= window.innerWidth",
        ),
        "mobile viewport has no horizontal overflow",
      );
      await evaluate('document.querySelector(".auth-text-action").click()');
      assert((await text()).includes("Check spam for your code"));
      await cdp.send("Page.navigate", { url: "http://127.0.0.1:5178/app" });
      await waitFor(
        async () => (await text()).includes("Welcome back"),
        "/app requires sign-in",
      );
      const beforeNotFound = apiRequests;
      await cdp.send("Page.navigate", {
        url: "http://127.0.0.1:5178/not-a-page",
      });
      await waitFor(
        async () => (await text()).includes("Page not found"),
        "unknown route",
      );
      assert.equal(
        apiRequests,
        beforeNotFound,
        "unknown routes do not request a session",
      );
      await evaluate('document.querySelector("main a").click()');
      await waitFor(
        async () => (await text()).includes("Your Personal AI Fitness Coach."),
        "not-found home link",
      );
      assert.deepEqual(errors, [], "no uncaught browser exceptions");
    } finally {
      cdp?.close();
      browser.kill("SIGTERM");
      server.kill("SIGTERM");
      await new Promise((resolve) => setTimeout(resolve, 250));
      await rm(profile, { recursive: true, force: true });
    }
  },
);
