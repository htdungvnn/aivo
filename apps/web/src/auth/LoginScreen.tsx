import { useEffect, useState } from "react";

import { formatMessage, useLocale } from "@aivo/i18n/react";
import { policyPath, termsPath } from "@aivo/i18n/policy";

import { authClient, mapAuthError } from "./client.ts";

type LoginStep = "email" | "otp";

type LoginProps = {
  onSuccess: () => Promise<void> | void;
};

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 24 24">
      <path
        d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
        fill="#EA4335"
      />
      <path
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
        fill="#4285F4"
      />
      <path
        d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 12.3s.6 3.3 1.6 5.3l3.7-2.8z"
        fill="#FBBC05"
      />
      <path
        d="M12 23.6c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.9 7.4 23.6 12 23.6z"
        fill="#34A853"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      aria-hidden="true"
      className="w-5 h-5"
      fill="#1877F2"
      viewBox="0 0 24 24"
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg
      aria-hidden="true"
      className="w-5 h-5"
      fill="none"
      stroke="#e2e4e9"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <rect
        x="2.5"
        y="4.5"
        width="19"
        height="15"
        rx="2"
        stroke="currentColor"
      />
      <path
        d="M3.5 6l8.5 6.5L20.5 6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  state_mismatch: "OAuth state mismatch. Please try signing in again.",
  state_security_mismatch: "OAuth state mismatch. Please try signing in again.",
  state_not_found: "OAuth state expired. Please try signing in again.",
  access_denied: "Sign-in was cancelled. Please try again.",
};

function oauthErrorMessage(
  params: URLSearchParams,
  t: ReturnType<typeof useLocale>["t"],
): string | null {
  const code = params.get("code") ?? params.get("error_code");
  if (!code) return null;
  return OAUTH_ERROR_MESSAGES[code] ?? t.auth.providerUnavailable;
}

export function LoginScreen({ onSuccess }: LoginProps) {
  const { t, locale } = useLocale();
  const [step, setStep] = useState<LoginStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(() =>
    oauthErrorMessage(new URLSearchParams(window.location.search), t),
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("error")) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const validateEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const sendOtp = async () => {
    const normalized = email.trim().toLowerCase();
    if (!validateEmail(normalized)) {
      setError(t.auth.invalidEmail);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { error: otpError } = await authClient.emailOtp.sendVerificationOtp(
        {
          email: normalized,
          type: "sign-in",
        },
      );
      if (otpError) {
        setError(
          mapAuthError(otpError) === "RATE_LIMITED"
            ? t.auth.rateLimited
            : t.auth.invalidEmail,
        );
        return;
      }
      setEmail(normalized);
      setStep("otp");
      setFeedback(formatMessage(t.auth.otpSent, { email: normalized }));
    } catch {
      setError(t.auth.networkUnavailable);
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async () => {
    if (!/^\d{6}$/.test(otp.trim())) {
      setError(t.auth.invalidOtp);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { error: signInError } = await authClient.signIn.emailOtp({
        email,
        otp: otp.trim(),
      });
      if (signInError) {
        const code = mapAuthError(signInError);
        setError(
          code === "RATE_LIMITED" ? t.auth.rateLimited : t.auth.invalidOtp,
        );
        return;
      }
      await onSuccess();
    } catch {
      setError(t.auth.networkUnavailable);
    } finally {
      setBusy(false);
    }
  };

  const socialSignIn = async (provider: "google" | "facebook") => {
    setBusy(true);
    setError(null);
    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: `${window.location.origin}/`,
        errorCallbackURL: `${window.location.origin}/?error=oauth_failed`,
        newUserCallbackURL: `${window.location.origin}/`,
      });
      if (result.error) {
        setError(t.auth.providerUnavailable);
      }
    } catch {
      setError(t.auth.networkUnavailable);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#111317] text-[#e2e4e9]">
      <header className="w-full px-6 md:px-12 py-6 max-w-7xl mx-auto flex justify-between items-center">
        <a href="/" className="inline-flex items-center" aria-label="AIVO">
          <img
            src="/brand/aivo-lockup.svg"
            alt="AIVO Health Intelligence"
            className="h-8 w-auto object-contain"
          />
        </a>
        <a
          href="mailto:support@aivo.app"
          className="text-[14px] font-semibold text-[#b0b4ba] hover:text-white transition-colors"
        >
          {t.auth.support}
        </a>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[440px] bg-[#1a1c1f] border border-[#333538] rounded-xl p-8">
          <div className="mb-8">
            <h1 className="font-display text-[28px] leading-[36px] font-semibold tracking-[-0.01em] text-white mb-2">
              {t.auth.welcomeBack}
            </h1>
            <p className="text-[16px] leading-[24px] text-[#e2bfb0]">
              {t.auth.signInSubtitle}
            </p>
          </div>

          <div className="flex flex-col gap-3 mb-6">
            <button
              type="button"
              disabled={busy}
              onClick={() => void socialSignIn("google")}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-[#0c0e11] border border-[#333538] hover:border-[#5a4136] rounded-lg text-[14px] font-semibold text-[#e2e4e9] transition-colors disabled:opacity-60"
            >
              <GoogleIcon />
              <span>{t.auth.continueWithGoogle}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void socialSignIn("facebook")}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-[#0c0e11] border border-[#333538] hover:border-[#5a4136] rounded-lg text-[14px] font-semibold text-[#e2e4e9] transition-colors disabled:opacity-60"
            >
              <FacebookIcon />
              <span>{t.auth.continueWithFacebook}</span>
            </button>
          </div>

          <div className="relative flex items-center py-2 mb-6">
            <div className="flex-grow border-t border-[#333538]" />
            <span className="flex-shrink mx-4 text-[12px] font-semibold tracking-[0.05em] text-[#a98a7d]">
              {t.auth.or}
            </span>
            <div className="flex-grow border-t border-[#333538]" />
          </div>

          {step === "email" ? (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                void sendOtp();
              }}
              noValidate
            >
              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-[14px] font-semibold text-white mb-2"
                >
                  {t.auth.emailAddress}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError(null);
                  }}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full px-4 py-3 bg-[#0c0e11] border border-[#333538] rounded-lg text-[16px] text-white placeholder:text-[#a98a7d]/60 focus:outline-none focus:border-[#ff6b00]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 px-6 bg-[#ff6b00] hover:bg-[#e55f00] text-white font-semibold text-[14px] rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <EmailIcon />
                <span>{busy ? t.auth.sending : t.auth.sendOtp}</span>
              </button>
            </form>
          ) : (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                void verifyOtp();
              }}
              noValidate
            >
              <div>
                <label
                  htmlFor="auth-otp"
                  className="block text-[14px] font-semibold text-white mb-2"
                >
                  {t.auth.enterOtp}
                </label>
                <input
                  id="auth-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(event) => {
                    setOtp(event.target.value.replace(/\D/g, ""));
                    setError(null);
                  }}
                  placeholder="000000"
                  className="w-full px-4 py-3 bg-[#0c0e11] border border-[#333538] rounded-lg text-[16px] tracking-[0.3em] text-white placeholder:text-[#a98a7d]/60 focus:outline-none focus:border-[#ff6b00]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 px-6 bg-[#ff6b00] hover:bg-[#e55f00] text-white font-semibold text-[14px] rounded-lg transition-colors disabled:opacity-60"
              >
                {busy ? t.auth.verifying : t.auth.verifyCode}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setStep("email");
                  setOtp("");
                  setError(null);
                }}
                className="text-[14px] font-semibold text-[#ffb693] hover:text-white transition-colors"
              >
                {t.auth.changeEmail}
              </button>
            </form>
          )}

          {feedback && (
            <div className="mt-5 p-4 rounded-lg bg-[#1e2023] border border-[#333538] border-l-4 border-l-[#ff6b00]">
              <p className="text-[14px] leading-[20px] text-white">
                {feedback}
              </p>
            </div>
          )}
          {error && (
            <p role="alert" className="mt-4 text-[14px] text-[#ffb4ab]">
              {error}
            </p>
          )}

          <p className="mt-6 text-center text-[14px] text-[#a98a7d] leading-relaxed">
            {formatMessage(t.auth.legal, {
              terms: t.auth.terms,
              privacy: t.auth.privacy,
            })}
          </p>
        </div>
      </main>

      <footer className="w-full px-6 md:px-12 py-6 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-[14px] text-[#e2bfb0]">
        <p>© 2025 AIVO Health Intelligence. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <a href={policyPath(locale)} className="hover:text-white">
            {t.auth.privacy}
          </a>
          <a href={termsPath(locale)} className="hover:text-white">
            {t.auth.terms}
          </a>
          <a href="#support" className="hover:text-white">
            {t.auth.support}
          </a>
        </div>
      </footer>
    </div>
  );
}
