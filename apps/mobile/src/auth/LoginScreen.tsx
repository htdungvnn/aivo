import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as WebBrowser from "expo-web-browser";

import { formatMessage, useLocale } from "@aivo/i18n/react";

import {
  listenForAuthCallback,
  restoreSession,
  sendEmailOtp,
  signInWithEmailOtp,
  signInWithSocial,
  type AuthResult,
} from "./client";

WebBrowser.maybeCompleteAuthSession();

type LoginStep = "email" | "otp";

function GoogleIcon() {
  return (
    <View style={styles.iconBadge}>
      <Text style={[styles.iconText, styles.googleText]}>G</Text>
    </View>
  );
}

function FacebookIcon() {
  return (
    <View style={styles.iconBadge}>
      <Text style={[styles.iconText, styles.facebookText]}>f</Text>
    </View>
  );
}

function EmailIcon() {
  return (
    <View style={styles.iconBadge}>
      <Text style={[styles.iconText, styles.emailText]}>@</Text>
    </View>
  );
}

export function LoginScreen({
  onAuthenticated,
}: {
  onAuthenticated: (
    result: Extract<AuthResult, { status: "signed-in" }>,
  ) => void;
}) {
  const { t } = useLocale();
  const [step, setStep] = useState<LoginStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const subscription = listenForAuthCallback(() => {
      void restoreSession().then((result) => {
        if (result.status === "signed-in") onAuthenticated(result);
      });
    });
    return () => subscription.remove();
  }, [onAuthenticated]);

  const handleSendOtp = async () => {
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError(t.auth.invalidEmail);
      return;
    }
    setBusy(true);
    setError(null);
    const failure = await sendEmailOtp(normalized);
    setBusy(false);
    if (failure) {
      setError(
        failure === "RATE_LIMITED"
          ? t.auth.rateLimited
          : failure === "INTERNAL_ERROR" || failure === "EMAIL_DELIVERY_FAILED"
            ? t.auth.emailDeliveryFailed
            : failure === "VALIDATION_ERROR"
              ? t.auth.invalidEmail
              : t.auth.emailDeliveryFailed,
      );
      return;
    }
    setEmail(normalized);
    setStep("otp");
    setFeedback(formatMessage(t.auth.otpSent, { email: normalized }));
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp.trim())) {
      setError(t.auth.invalidOtp);
      return;
    }
    setBusy(true);
    setError(null);
    const result = await signInWithEmailOtp(email, otp.trim());
    setBusy(false);
    if (result.status === "signed-in") {
      onAuthenticated(result);
      return;
    }
    setError(
      result.status === "error" && result.code === "RATE_LIMITED"
        ? t.auth.rateLimited
        : t.auth.invalidOtp,
    );
  };

  const handleSocial = async (provider: "google" | "facebook") => {
    setBusy(true);
    setError(null);
    const result = await signInWithSocial(provider);
    setBusy(false);
    if (result.status === "signed-in") {
      onAuthenticated(result);
      return;
    }
    if (result.status === "error") {
      setError(
        result.code === "RATE_LIMITED"
          ? t.auth.rateLimited
          : t.auth.providerUnavailable,
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.brandBlock}>
            <View style={styles.logoFrame}>
              <Image
                source={require("@/assets/brand/aivo-icon.png")}
                style={styles.logo}
                accessibilityLabel="AIVO"
              />
            </View>
            <Text style={styles.headline}>{t.auth.welcomeMobile}</Text>
            <Text style={styles.subtitle}>{t.auth.mobileSubtitle}</Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.socialButton}
              disabled={busy}
              onPress={() => void handleSocial("google")}
            >
              <GoogleIcon />
              <Text style={styles.socialLabel}>
                {t.auth.continueWithGoogle}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              disabled={busy}
              onPress={() => void handleSocial("facebook")}
            >
              <FacebookIcon />
              <Text style={styles.socialLabel}>
                {t.auth.continueWithFacebook}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerLabel}>{t.auth.or}</Text>
            <View style={styles.dividerLine} />
          </View>

          {step === "email" ? (
            <View style={styles.form}>
              <Text style={styles.fieldLabel}>{t.auth.emailAddress}</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setError(null);
                }}
                placeholder={t.auth.emailPlaceholder}
                placeholderTextColor="#a98a7d"
                autoCapitalize="none"
                keyboardType="email-address"
                textContentType="emailAddress"
                autoComplete="email"
              />
              <TouchableOpacity
                style={styles.primaryButton}
                disabled={busy}
                onPress={() => void handleSendOtp()}
              >
                {busy ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <View style={styles.primaryButtonContent}>
                    <EmailIcon />
                    <Text style={styles.primaryLabel}>{t.auth.sendOtp}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.form}>
              <Text style={styles.fieldLabel}>{t.auth.enterOtp}</Text>
              <TextInput
                style={[styles.input, styles.otpInput]}
                value={otp}
                onChangeText={(value) => {
                  setOtp(value.replace(/\D/g, "").slice(0, 6));
                  setError(null);
                }}
                placeholder="000000"
                placeholderTextColor="#a98a7d"
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                maxLength={6}
              />
              <TouchableOpacity
                style={styles.primaryButton}
                disabled={busy}
                onPress={() => void handleVerifyOtp()}
              >
                {busy ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.primaryLabel}>{t.auth.verifyCode}</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setStep("email");
                  setOtp("");
                  setError(null);
                }}
              >
                <Text style={styles.linkLabel}>{t.auth.changeEmail}</Text>
              </TouchableOpacity>
            </View>
          )}

          {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
          {error ? (
            <Text style={styles.error} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}
        </View>

        <Text style={styles.legal}>
          {formatMessage(t.auth.legal, {
            terms: t.auth.terms,
            privacy: t.auth.privacy,
          })}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#111317",
  },
  container: {
    flexGrow: 1,
    backgroundColor: "#111317",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    justifyContent: "space-between",
  },
  content: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
  },
  brandBlock: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoFrame: {
    width: 80,
    height: 80,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#333538",
    backgroundColor: "#0c0e11",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 14,
  },
  headline: {
    fontFamily: "System",
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    color: "#e2e2e6",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: "#e2bfb0",
    textAlign: "center",
    maxWidth: 320,
  },
  actions: {
    gap: 12,
  },
  socialButton: {
    height: 56,
    borderRadius: 8,
    backgroundColor: "#1a1c1f",
    borderWidth: 1,
    borderColor: "#333538",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 20,
  },
  iconBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 16,
    fontWeight: "700",
  },
  googleText: {
    color: "#4285F4",
  },
  facebookText: {
    color: "#1877F2",
  },
  emailText: {
    color: "#ffffff",
  },
  socialLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#e2e4e9",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 28,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#333538",
  },
  dividerLabel: {
    marginHorizontal: 16,
    fontSize: 12,
    fontWeight: "600",
    color: "#a98a7d",
  },
  form: {
    gap: 12,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#e2e4e9",
  },
  input: {
    height: 56,
    borderRadius: 8,
    backgroundColor: "#0c0e11",
    borderWidth: 1,
    borderColor: "#333538",
    paddingHorizontal: 16,
    color: "#e2e4e9",
    fontFamily: "System",
    fontSize: 16,
    letterSpacing: 0,
    textAlignVertical: "center",
  },
  otpInput: {
    letterSpacing: 8,
    textAlign: "center",
  },
  primaryButton: {
    height: 56,
    borderRadius: 8,
    backgroundColor: "#ff6b00",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  primaryButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  primaryLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  linkLabel: {
    color: "#ffb693",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 8,
  },
  feedback: {
    marginTop: 16,
    color: "#ffb693",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  error: {
    marginTop: 16,
    color: "#ffb4ab",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  legal: {
    fontSize: 14,
    lineHeight: 20,
    color: "#a98a7d",
    textAlign: "center",
    maxWidth: 440,
    alignSelf: "center",
    paddingTop: 32,
  },
});
