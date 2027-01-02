import type { ReactNode } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useLocale } from "@aivo/i18n/react";

import { Icon } from "./Icon";
import type { IconName } from "./icons";

export type BottomTabKey =
  "home" | "dailyPlan" | "aiCoach" | "mealPlan" | "settings";

const TABS: {
  key: BottomTabKey;
  icon: IconName;
  labelKey: "home" | "dailyPlan" | "aiCoach" | "mealPlan" | "settings";
}[] = [
  { key: "home", icon: "home", labelKey: "home" },
  { key: "dailyPlan", icon: "calendar_today", labelKey: "dailyPlan" },
  { key: "aiCoach", icon: "auto_awesome", labelKey: "aiCoach" },
  { key: "mealPlan", icon: "restaurant", labelKey: "mealPlan" },
  { key: "settings", icon: "settings", labelKey: "settings" },
];

const TAB_LABEL_KEYS = {
  home: "home",
  dailyPlan: "dailyPlan",
  aiCoach: "aiCoach",
  mealPlan: "mealPlan",
  settings: "settings",
} as const;

export function CommonLayout({
  title,
  dateLabel,
  notificationDot = false,
  activeTab = "home",
  onTabPress,
  onNotificationsPress,
  onLocaleToggle,
  children,
}: {
  title: string;
  dateLabel?: string;
  notificationDot?: boolean;
  activeTab?: BottomTabKey;
  onTabPress?: (tab: BottomTabKey) => void;
  onNotificationsPress?: () => void;
  onLocaleToggle?: () => void;
  children?: ReactNode;
}) {
  const { t, locale, toggleLocale } = useLocale();
  const nav = t.nav;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.shell}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>A</Text>
            </View>
            <View>
              {dateLabel && <Text style={styles.dateLabel}>{dateLabel}</Text>}
              <Text style={styles.title}>{title}</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Pressable
              onPress={onLocaleToggle ?? toggleLocale}
              accessibilityRole="button"
              accessibilityLabel={t.languageLabel}
              style={styles.localeButton}
            >
              <Text style={styles.localeLabel}>
                {locale === "vi" ? "EN" : "VI"}
              </Text>
            </Pressable>
            <Pressable
              onPress={onNotificationsPress}
              accessibilityRole="button"
              accessibilityLabel={nav.notifications}
              style={styles.notificationButton}
            >
              <Icon name="notifications" size={22} color="#e2bfb0" />
              {notificationDot && <View style={styles.notificationDot} />}
            </Pressable>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {children}
        </ScrollView>

        <View style={styles.bottomNav} accessibilityRole="tablist">
          {TABS.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => onTabPress?.(tab.key)}
                style={[styles.tab, active && styles.tabActive]}
              >
                <Icon
                  name={tab.icon}
                  size={18}
                  color={active ? "#572000" : "#e2bfb0"}
                  filled={active}
                />
                <Text
                  style={[styles.tabLabel, active && styles.tabLabelActive]}
                >
                  {nav[TAB_LABEL_KEYS[tab.key]]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#111317",
  },
  shell: {
    flex: 1,
    backgroundColor: "#111317",
  },
  header: {
    backgroundColor: "#1a1c1f",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#282a2d",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#ff6b00",
    fontSize: 16,
    fontWeight: "700",
  },
  dateLabel: {
    color: "#e2bfb0",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    color: "#e2e2e6",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  localeButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#282a2d",
  },
  localeLabel: {
    color: "#ffb693",
    fontSize: 12,
    fontWeight: "600",
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ff6b00",
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 96,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#1a1c1f",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tab: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
    minWidth: 60,
  },
  tabActive: {
    backgroundColor: "#ff6b00",
  },
  tabLabel: {
    color: "#e2bfb0",
    fontSize: 10,
    fontWeight: "600",
    marginTop: 2,
  },
  tabLabelActive: {
    color: "#572000",
  },
});
