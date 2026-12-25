import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  authErrorMessage,
  isValidOTP,
  normalizeEmail,
  readIdentity,
  RESEND_COOLDOWN_MS,
  secondsUntilResend,
  type Identity,
} from "@aivo/auth-core";
import { apiURL, authClient, authConfigured } from "./client";
import aivoLogo from "../assets/aivo-logo.svg";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/manrope/600.css";
import "./auth.css";

export function AuthGate({ children }: { children: ReactNode }) {
  if (!authConfigured)
    return (
      <AuthCard>
        <OTPForm disabledReason="Sign-in is not configured yet. Configure a valid HTTPS API origin to enable email codes." />
      </AuthCard>
    );
  return <SessionGate>{children}</SessionGate>;
}

function SessionGate({ children }: { children: ReactNode }) {
  const session = authClient.useSession();
  const [identityState, setIdentityState] = useState<{
    key: string;
    value: Identity | null;
  } | null>(null);
  const [identityFailure, setIdentityFailure] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [retry, setRetry] = useState(0);
  const sessionId = session.data?.session.id;
  const refetchSession = session.refetch;
  const requestKey = `${sessionId ?? ""}:${retry}`;
  const identity =
    identityState?.key === requestKey ? identityState.value : null;
  const identityError =
    identityFailure?.key === requestKey ? identityFailure.message : "";
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    if (!sessionId) return;
    fetch(`${apiURL}/api/auth/me`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(readIdentity)
      .then((value) => {
        if (!controller.signal.aborted) {
          setIdentityState({ key: requestKey, value });
          if (!value) void refetchSession();
        }
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setIdentityFailure({
            key: requestKey,
            message:
              "Unable to restore your account. Check your connection and try again.",
          });
      });
    return () => controller.abort();
  }, [sessionId, requestKey, refetchSession]);

  async function signOut() {
    setBusy(true);
    setActionError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      setIdentityState(null);
    } catch {
      setActionError("Unable to sign out. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function completeOnboarding() {
    setBusy(true);
    setActionError("");
    try {
      const response = await fetch(`${apiURL}/api/onboarding/complete`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (response.status === 401) {
        await session.refetch();
        return;
      }
      if (!response.ok) throw new Error();
      setRetry((value) => value + 1);
    } catch {
      setActionError("Unable to continue. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (session.isPending)
    return (
      <AuthCard>
        <p role="status">Restoring your session…</p>
      </AuthCard>
    );
  if (identityError || (session.error && session.data))
    return (
      <AuthCard>
        <p role="alert">{identityError || "Unable to connect to sign-in."}</p>
        <button
          onClick={() => {
            void session.refetch();
            setRetry((value) => value + 1);
          }}
        >
          Try again
        </button>
      </AuthCard>
    );
  if (!session.data)
    return (
      <AuthCard>
        <OTPForm />
      </AuthCard>
    );
  if (!identity)
    return (
      <AuthCard>
        <p role="status">Loading your account…</p>
      </AuthCard>
    );
  if (!identity.onboarding.completed)
    return (
      <AuthCard>
        <h1>Welcome to AIVO</h1>
        <p>Your email is verified. Continue to your home screen.</p>
        {actionError && <p role="alert">{actionError}</p>}
        <button disabled={busy} onClick={() => void completeOnboarding()}>
          Continue to AIVO
        </button>
        <button
          className="auth-secondary"
          disabled={busy}
          onClick={() => void signOut()}
        >
          Sign out
        </button>
      </AuthCard>
    );
  return (
    <>
      <header className="auth-account">
        <span>Signed in as {identity.user.email}</span>
        <button disabled={busy} onClick={() => void signOut()}>
          Sign out
        </button>
        {actionError && <span role="alert">{actionError}</span>}
      </header>
      {children}
    </>
  );
}

function AuthCard({ children }: { children: ReactNode }) {
  const [showSupport, setShowSupport] = useState(false);
  const [year] = useState(() => new Date().getFullYear());
  return (
    <div className="auth-shell">
      <header className="auth-brand">
        <img
          src={aivoLogo}
          alt="AIVO Health Intelligence"
          width="140"
          height="40"
        />
        <button
          className="auth-text-action"
          onClick={() => setShowSupport((value) => !value)}
          aria-expanded={showSupport}
        >
          Support
        </button>
      </header>
      {showSupport && (
        <aside className="auth-support" role="status">
          Use the email address you registered with. Check spam for your code
          and wait one minute before resending. Codes expire after five minutes.
        </aside>
      )}
      <main className="auth-main">
        <section className="auth-card">{children}</section>
      </main>
      <footer className="auth-footer">
        <span>© {year} AIVO Health Intelligence. All rights reserved.</span>
        <span>Privacy Policy · Terms of Service · Help Center</span>
      </footer>
    </div>
  );
}

function SocialOptions() {
  return (
    <div className="auth-social-section">
      <div className="auth-social-buttons">
        <button
          className="auth-social"
          type="button"
          disabled
          aria-describedby="social-availability"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 12.3s.6 3.3 1.6 5.3l3.7-2.8z"
            />
            <path
              fill="#34A853"
              d="M12 23.6c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.9 7.4 23.6 12 23.6z"
            />
          </svg>
          Continue with Google
        </button>
        <button
          className="auth-social"
          type="button"
          disabled
          aria-describedby="social-availability"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              fill="#1877F2"
              d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
            />
          </svg>
          Continue with Facebook
        </button>
      </div>
      <p id="social-availability" className="auth-social-note">
        Social sign-in is not enabled yet. Continue with email below.
      </p>
      <div className="auth-divider">
        <span>OR</span>
      </div>
    </div>
  );
}

function OTPForm({ disabledReason }: { disabledReason?: string }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const [error, setError] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const codeInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (step === "code") codeInput.current?.focus();
    else emailInput.current?.focus();
  }, [step]);
  const remaining = secondsUntilResend(resendAt, now);

  async function sendCode() {
    if (
      disabledReason ||
      pendingRef.current ||
      secondsUntilResend(resendAt) > 0
    )
      return;
    const normalized = normalizeEmail(email);
    if (!normalized) {
      setError("Enter a valid email address.");
      return;
    }
    pendingRef.current = true;
    setPending(true);
    setError("");
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: normalized,
        type: "sign-in",
      });
      if (result.error) {
        setError(authErrorMessage(result.error.status));
        if (result.error.status === 429)
          setResendAt(Date.now() + RESEND_COOLDOWN_MS);
        return;
      }
      setEmail(normalized);
      setCode("");
      setStep("code");
      setNow(Date.now());
      setResendAt(Date.now() + RESEND_COOLDOWN_MS);
    } catch {
      setError("Unable to send a code. Check your connection and try again.");
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }
  async function verifyCode(event: FormEvent) {
    event.preventDefault();
    if (pendingRef.current) return;
    if (!isValidOTP(code)) {
      setError("Enter the six-digit code from your email.");
      return;
    }
    pendingRef.current = true;
    setPending(true);
    setError("");
    try {
      const result = await authClient.signIn.emailOtp({ email, otp: code });
      if (result.error) setError(authErrorMessage(result.error.status));
    } catch {
      setError(
        "Unable to verify the code. Check your connection and try again.",
      );
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }
  return (
    <>
      <h1>{step === "email" ? "Welcome back" : "Check your email"}</h1>
      <p>
        {step === "email"
          ? "Sign in to your AIVO Health Intelligence account."
          : `Enter the six-digit code sent to ${email}. It expires in 5 minutes.`}
      </p>
      {step === "email" && <SocialOptions />}
      <form
        onSubmit={
          step === "email"
            ? (event) => {
                event.preventDefault();
                void sendCode();
              }
            : (event) => void verifyCode(event)
        }
        aria-busy={pending}
      >
        {step === "email" ? (
          <>
            <label htmlFor="auth-email">Email address</label>
            <input
              ref={emailInput}
              id="auth-email"
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
              value={email}
              maxLength={254}
              onChange={(event) => setEmail(event.target.value)}
              disabled={pending}
              required
              aria-describedby={error ? "auth-error" : undefined}
            />
          </>
        ) : (
          <>
            <label htmlFor="auth-code">Verification code</label>
            <input
              ref={codeInput}
              id="auth-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, ""))
              }
              disabled={pending}
              required
              aria-describedby={error ? "auth-error" : undefined}
            />
          </>
        )}
        {error && (
          <p id="auth-error" role="alert">
            {error}
          </p>
        )}
        {disabledReason && <p role="status">{disabledReason}</p>}
        <button
          type="submit"
          disabled={
            Boolean(disabledReason) ||
            pending ||
            (step === "email" && remaining > 0)
          }
        >
          {pending
            ? "Please wait…"
            : step === "email"
              ? remaining > 0
                ? `Try again in ${remaining}s`
                : "Send OTP"
              : "Verify and continue"}
        </button>
      </form>
      {step === "code" && (
        <>
          <button
            className="auth-secondary"
            disabled={pending || remaining > 0}
            onClick={() => void sendCode()}
          >
            {remaining > 0 ? `Resend code in ${remaining}s` : "Resend code"}
          </button>
          <button
            className="auth-secondary"
            disabled={pending}
            onClick={() => {
              setStep("email");
              setCode("");
              setError("");
            }}
          >
            Use another email
          </button>
        </>
      )}
      <p className="auth-note" role="status">
        {step === "email"
          ? "No password needed. New accounts are created after email verification."
          : "Never share your sign-in code with anyone."}
      </p>
      <p className="auth-legal">
        Terms of Service and Privacy Policy will be available before public
        release.
      </p>
    </>
  );
}
