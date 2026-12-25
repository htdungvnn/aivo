import { useState } from "react";
import aivoLogo from "./assets/aivo-logo.svg";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";

// Existing authenticated starter workspace; product dashboards are not implemented yet.
function App() {
  const [count, setCount] = useState(0);
  const resourceLink =
    "inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-surface-card px-4 py-3 text-sm text-foreground transition-colors hover:border-brand";

  return (
    <main className="mx-auto flex w-full max-w-6xl grow flex-col text-center">
      <section
        id="center"
        className="flex grow flex-col items-center justify-center gap-6 px-5 py-16"
      >
        <img
          src={aivoLogo}
          className="h-auto w-full max-w-105"
          width="560"
          height="160"
          alt="AIVO"
        />
        <div>
          <h1 className="mb-4 font-display text-4xl font-semibold">
            Get started
          </h1>
          <p className="text-muted">
            Edit{" "}
            <code className="rounded bg-surface-card px-2 py-1 font-mono text-sm">
              src/App.tsx
            </code>{" "}
            and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter rounded-lg border border-brand/30 bg-brand/10 px-4 py-3 font-mono text-brand transition-colors hover:border-brand"
          onClick={() => setCount((value) => value + 1)}
        >
          Count is {count}
        </button>
      </section>
      <section
        id="next-steps"
        className="grid border-t border-white/10 md:grid-cols-2 md:text-left"
      >
        <div
          id="docs"
          className="border-b border-white/10 p-8 md:border-r md:border-b-0"
        >
          <svg className="mb-4 inline-block size-6" aria-hidden="true">
            <use href="/icons.svg#documentation-icon" />
          </svg>
          <h2 className="mb-2 font-display text-2xl font-semibold">
            Documentation
          </h2>
          <p className="text-muted">Your questions, answered</p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
            <li>
              <a
                className={resourceLink}
                href="https://vite.dev/"
                target="_blank"
                rel="noreferrer"
              >
                <img className="size-5" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a
                className={resourceLink}
                href="https://react.dev/"
                target="_blank"
                rel="noreferrer"
              >
                <img className="size-5" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social" className="p-8">
          <svg className="mb-4 inline-block size-6" aria-hidden="true">
            <use href="/icons.svg#social-icon" />
          </svg>
          <h2 className="mb-2 font-display text-2xl font-semibold">
            Connect with us
          </h2>
          <p className="text-muted">Join the Vite community</p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
            {[
              ["GitHub", "https://github.com/vitejs/vite", "github-icon"],
              ["Discord", "https://chat.vite.dev/", "discord-icon"],
              ["X.com", "https://x.com/vite_js", "x-icon"],
              ["Bluesky", "https://bsky.app/profile/vite.dev", "bluesky-icon"],
            ].map(([label, href, icon]) => (
              <li key={label}>
                <a
                  className={resourceLink}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                >
                  <svg className="size-5" aria-hidden="true">
                    <use href={`/icons.svg#${icon}`} />
                  </svg>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

export default App;
