import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useLocale } from "@aivo/i18n/react";

import { signOut } from "@/auth/client";
import { CommonLayout } from "@/components/common-layout/CommonLayout";

export function SignedInEmptyPage({ onExit }: { onExit: () => void }) {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState<"home" | "settings">("home");
  const [exiting, setExiting] = useState(false);

  const handleExit = useCallback(() => {
    setExiting(true);
    void signOut().finally(() => {
      setExiting(false);
      onExit();
    });
  }, [onExit]);

  const dateLabel = new Intl.DateTimeFormat(
    t.languageLabel === "Tiếng Việt" ? "vi-VN" : "en-US",
    {
      weekday: "long",
      month: "short",
      day: "numeric",
    },
  )
    .format(new Date())
    .toUpperCase();

  return (
    <CommonLayout
      title={activeTab === "settings" ? t.nav.settings : t.nav.home}
      dateLabel={dateLabel}
      notificationDot
      activeTab={activeTab}
      onTabPress={(tab) => {
        if (tab === "settings") {
          setActiveTab("settings");
        } else {
          setActiveTab("home");
        }
      }}
    >
      <View style={styles.contentBox}>
        <Text style={styles.placeholder}>Common Layout — Content Area</Text>
        <TouchableOpacity
          style={styles.exitButton}
          disabled={exiting}
          onPress={handleExit}
          accessibilityRole="button"
        >
          {exiting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.exitLabel}>{t.auth.signOut}</Text>
          )}
        </TouchableOpacity>
      </View>
    </CommonLayout>
  );
}

const styles = StyleSheet.create({
  contentBox: {
    flex: 1,
    minHeight: 320,
    borderWidth: 1,
    borderColor: "#5a4136",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    padding: 24,
  },
  placeholder: {
    color: "#e2bfb0",
    fontSize: 14,
    textAlign: "center",
  },
  exitButton: {
    height: 48,
    minWidth: 140,
    paddingHorizontal: 28,
    borderRadius: 24,
    backgroundColor: "#ff6b00",
    alignItems: "center",
    justifyContent: "center",
  },
  exitLabel: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
});
