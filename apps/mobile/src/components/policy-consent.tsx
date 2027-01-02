import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useLocale } from "@aivo/i18n/react";

import { clearSessionToken, getStoredSessionToken } from "@/auth/client";
import {
  getPolicyConsent,
  hasAcceptedPolicy,
  storePolicyConsent,
} from "@/hooks/policy-consent";

type PolicyConsentProps = {
  onAccepted: () => void;
  onDeclined: () => void;
};

export function usePolicyConsent() {
  const { t } = useLocale();
  const [needsConsent, setNeedsConsent] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    void Promise.all([getStoredSessionToken(), getPolicyConsent()]).then(
      ([token, consent]) => {
        if (!active) return;
        setNeedsConsent(Boolean(token) && !hasAcceptedPolicy(consent));
        setChecking(false);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const accept = async () => {
    await storePolicyConsent();
    setNeedsConsent(false);
  };

  const decline = async () => {
    await clearSessionToken();
    setNeedsConsent(false);
  };

  return {
    checking,
    needsConsent,
    accept,
    decline,
  };
}

export function PolicyConsentModal({
  visible,
  onAccept,
  onDecline,
}: {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const { t } = useLocale();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDecline}
    >
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityRole="alert">
          <ScrollView contentContainerStyle={styles.scroll}>
            <Text style={styles.draft}>{t.auth.policyDraft}</Text>
            <Text style={styles.title}>{t.auth.policyConsentTitle}</Text>
            <Text style={styles.body}>{t.auth.policyConsentBody}</Text>
            <Text style={styles.notice}>{t.auth.policyNotice}</Text>
          </ScrollView>
          <View style={styles.actions}>
            <Pressable
              style={styles.secondary}
              onPress={onDecline}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryLabel}>
                {t.auth.policyConsentDecline}
              </Text>
            </Pressable>
            <Pressable
              style={styles.primary}
              onPress={onAccept}
              accessibilityRole="button"
            >
              <Text style={styles.primaryLabel}>
                {t.auth.policyConsentAgree}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    maxHeight: "80%",
    backgroundColor: "#1a1c1f",
    borderWidth: 1,
    borderColor: "#333538",
    borderRadius: 12,
    padding: 24,
  },
  scroll: {
    gap: 12,
  },
  draft: {
    fontSize: 12,
    fontWeight: "700",
    color: "#ffb693",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#ffffff",
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: "#e2e4e9",
  },
  notice: {
    fontSize: 13,
    lineHeight: 19,
    color: "#a98a7d",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  secondary: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#333538",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryLabel: {
    color: "#e2e4e9",
    fontSize: 14,
    fontWeight: "600",
  },
  primary: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#ff6b00",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryLabel: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
});
