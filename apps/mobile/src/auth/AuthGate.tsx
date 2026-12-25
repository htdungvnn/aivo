import { Image } from "expo-image";
import { useFonts } from "expo-font";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { TextInputInstance } from "react-native";
import {
  authErrorMessage,
  isValidOTP,
  normalizeEmail,
  readIdentity,
  RESEND_COOLDOWN_MS,
  secondsUntilResend,
  type Identity,
} from "@aivo/auth-core";
import { ThemedText as BaseThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { accountFetch, authClient, authConfigured } from "./client";
import { GOOGLE_ICON, FACEBOOK_ICON } from "./social-icons";

export function AuthGate({ children }: { children: ReactNode }) {
  if (!authConfigured)
    return (
      <AuthCard>
        <OTPForm disabledReason="Sign-in is not configured yet. Set EXPO_PUBLIC_API_URL to a valid API origin to enable email codes." />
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
  const [actionError, setActionError] = useState("");
  const [retry, setRetry] = useState(0);
  const sessionId = session.data?.session.id;
  const refetchSession = session.refetch;
  const requestKey = `${sessionId ?? ""}:${retry}`;
  const identity =
    identityState?.key === requestKey ? identityState.value : null;
  const error =
    identityFailure?.key === requestKey ? identityFailure.message : actionError;
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    if (!sessionId) return;
    accountFetch("/api/auth/me", { signal: controller.signal })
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
      const response = await accountFetch("/api/onboarding/complete", {
        method: "POST",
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
        <ActivityIndicator color="#FF6B00" />
        <AuthText accessibilityRole="text">Restoring your session…</AuthText>
      </AuthCard>
    );
  if ((session.error && session.data) || (error && !identity))
    return (
      <AuthCard>
        <AuthText accessibilityRole="alert">
          {error || "Unable to connect to sign-in."}
        </AuthText>
        <AuthButton
          label="Try again"
          onPress={() => {
            void session.refetch();
            setRetry((value) => value + 1);
          }}
        />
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
        <ActivityIndicator color="#FF6B00" />
        <AuthText>Loading your account…</AuthText>
      </AuthCard>
    );
  if (!identity.onboarding.completed)
    return (
      <AuthCard>
        <AuthText type="subtitle">Welcome to AIVO</AuthText>
        <AuthText>
          Your email is verified. Continue to your home screen.
        </AuthText>
        {error && <AuthText accessibilityRole="alert">{error}</AuthText>}
        <AuthButton
          label="Continue to AIVO"
          disabled={busy}
          onPress={() => void completeOnboarding()}
        />
        <AuthButton
          secondary
          label="Sign out"
          disabled={busy}
          onPress={() => void signOut()}
        />
      </AuthCard>
    );
  return (
    <View style={styles.session}>
      <SafeAreaView edges={["top"]}>
        <ThemedView style={styles.account}>
          <AuthText type="small" style={styles.accountEmail} numberOfLines={1}>
            {identity.user.email}
          </AuthText>
          <AuthButton
            secondary
            label="Sign out"
            disabled={busy}
            onPress={() => void signOut()}
          />
        </ThemedView>
      </SafeAreaView>
      {error && <AuthText accessibilityRole="alert">{error}</AuthText>}
      {children}
    </View>
  );
}

function AuthText({ style, ...props }: ComponentProps<typeof BaseThemedText>) {
  return <BaseThemedText {...props} style={[styles.authText, style]} />;
}

function AuthCard({ children }: { children: ReactNode }) {
  const [fontsLoaded, fontError] = useFonts({
    AivoInter: require("@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf"),
    AivoInterSemiBold: require("@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf"),
    AivoManrope: require("@expo-google-fonts/manrope/700Bold/Manrope_700Bold.ttf"),
  });
  if (!fontsLoaded && !fontError)
    return (
      <ThemedView style={styles.session}>
        <ActivityIndicator color="#FF6B00" />
      </ThemedView>
    );
  return (
    <ThemedView style={styles.session}>
      <SafeAreaView style={styles.session}>
        <KeyboardAvoidingView
          style={styles.session}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.shell}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.card}>
              <Image
                source={require("@/assets/images/aivo-icon.png")}
                style={styles.logo}
                accessibilityLabel="AIVO"
              />
              {children}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

function AuthButton({
  label,
  onPress,
  disabled = false,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondaryButton,
        (disabled || pressed) && styles.disabled,
      ]}
    >
      <AuthText style={secondary ? undefined : styles.buttonText}>
        {label}
      </AuthText>
    </Pressable>
  );
}

function OTPForm({ disabledReason }: { disabledReason?: string }) {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const [error, setError] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const input = useRef<TextInputInstance>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    input.current?.focus();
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
  async function verifyCode() {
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
      <AuthText type="subtitle" style={styles.title}>
        {step === "email" ? "Welcome to AIVO" : "Check your email"}
      </AuthText>
      <AuthText style={step === "email" ? styles.tagline : undefined}>
        {step === "email"
          ? "Personalized fitness, nutrition, and AI wellness."
          : `Enter the six-digit code sent to ${email}. It expires in 5 minutes.`}
      </AuthText>
      {step === "email" && (
        <View style={styles.socialSection}>
          <Pressable
            disabled
            accessibilityRole="button"
            accessibilityState={{ disabled: true }}
            style={styles.socialButton}
          >
            <Image source={{ uri: GOOGLE_ICON }} style={styles.socialIcon} />
            <AuthText style={styles.label}>Continue with Google</AuthText>
          </Pressable>
          <Pressable
            disabled
            accessibilityRole="button"
            accessibilityState={{ disabled: true }}
            style={styles.socialButton}
          >
            <Image source={{ uri: FACEBOOK_ICON }} style={styles.socialIcon} />
            <AuthText style={styles.label}>Continue with Facebook</AuthText>
          </Pressable>
          <AuthText type="small" style={styles.socialNote}>
            Social sign-in is not enabled yet. Continue with email below.
          </AuthText>
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <AuthText type="small" style={styles.muted}>
              OR
            </AuthText>
            <View style={styles.dividerLine} />
          </View>
        </View>
      )}
      <AuthText style={styles.label}>
        {step === "email" ? "Email address" : "Verification code"}
      </AuthText>
      <TextInput
        key={step}
        ref={input}
        accessibilityLabel={
          step === "email" ? "Email address" : "Verification code"
        }
        value={step === "email" ? email : code}
        onChangeText={
          step === "email"
            ? setEmail
            : (value) => setCode(value.replace(/\D/g, ""))
        }
        placeholder={step === "email" ? "name@example.com" : "000000"}
        placeholderTextColor="#A98A7D"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={step === "email" ? "email-address" : "number-pad"}
        textContentType={step === "email" ? "emailAddress" : "oneTimeCode"}
        autoComplete={step === "email" ? "email" : "one-time-code"}
        maxLength={step === "email" ? 254 : 6}
        editable={!pending}
        onSubmitEditing={() =>
          void (step === "email" ? sendCode() : verifyCode())
        }
        style={styles.input}
      />
      {error && <AuthText accessibilityRole="alert">{error}</AuthText>}
      {disabledReason && (
        <AuthText accessibilityRole="text" style={styles.socialNote}>
          {disabledReason}
        </AuthText>
      )}
      <AuthButton
        label={
          pending
            ? "Please wait…"
            : step === "email"
              ? remaining > 0
                ? `Try again in ${remaining}s`
                : "Send OTP"
              : "Verify and continue"
        }
        disabled={
          Boolean(disabledReason) ||
          pending ||
          (step === "email" && remaining > 0)
        }
        onPress={() => void (step === "email" ? sendCode() : verifyCode())}
      />
      {step === "code" && (
        <>
          <AuthButton
            secondary
            label={
              remaining > 0 ? `Resend code in ${remaining}s` : "Resend code"
            }
            disabled={pending || remaining > 0}
            onPress={() => void sendCode()}
          />
          <AuthButton
            secondary
            label="Use another email"
            disabled={pending}
            onPress={() => {
              setStep("email");
              setCode("");
              setError("");
            }}
          />
        </>
      )}
      <AuthText type="small" style={styles.socialNote}>
        {step === "email"
          ? "No password needed. New accounts are created after email verification."
          : "Never share your sign-in code with anyone."}
      </AuthText>
      <AuthText type="small" style={styles.legal}>
        Terms & Privacy Policy will be available before public release.
      </AuthText>
    </>
  );
}

const styles = StyleSheet.create({
  session: { flex: 1, backgroundColor: "#111317" },
  shell: {
    flexGrow: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32,
  },
  card: { width: "100%", maxWidth: 448, gap: 16 },
  authText: { color: "#E2E2E6", fontFamily: "AivoInter" },
  tagline: { textAlign: "center", color: "#E2BFB0", marginBottom: 24 },
  label: { fontFamily: "AivoInterSemiBold", fontSize: 14 },
  muted: { color: "#A98A7D" },
  socialSection: { gap: 12 },
  socialButton: {
    minHeight: 56,
    borderWidth: 1,
    borderColor: "#333538",
    borderRadius: 8,
    backgroundColor: "#1A1C1F",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    opacity: 0.75,
  },
  socialIcon: { width: 20, height: 20 },
  socialNote: { color: "#A98A7D", textAlign: "center", fontSize: 12 },
  divider: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
    marginVertical: 16,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#333538" },
  legal: {
    textAlign: "center",
    color: "#A98A7D",
    paddingTop: 24,
    fontSize: 12,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontFamily: "AivoManrope",
    textAlign: "center",
  },
  secondaryButton: {
    backgroundColor: "#1A1C1F",
    borderWidth: 1,
    borderColor: "#333538",
  },
  logo: {
    width: 80,
    height: 80,
    alignSelf: "center",
    borderRadius: 12,
    marginBottom: 8,
  },
  input: {
    minHeight: 56,
    borderWidth: 1,
    borderColor: "#333538",
    backgroundColor: "#0C0E11",
    color: "#E2E2E6",
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
  },
  button: {
    minHeight: 48,
    backgroundColor: "#FF6B00",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "#0D0F12", fontWeight: "600" },
  disabled: { opacity: 0.5 },
  account: {
    backgroundColor: "#111317",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  accountEmail: { flex: 1 },
});
