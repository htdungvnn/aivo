import { Pressable, StyleSheet, Text, View } from "react-native";

import { useLocale } from "@aivo/i18n/react";

export function LanguageToggle() {
  const { locale, toggleLocale, t } = useLocale();

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t.languageLabel}</Text>
      <Pressable
        onPress={toggleLocale}
        accessibilityRole="button"
        accessibilityLabel={t.languageLabel}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonLabel}>{locale === "vi" ? "EN" : "VI"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: "#1a1c1f",
  },
  button: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#333538",
  },
  buttonLabel: {
    color: "#e2e4e9",
    fontSize: 13,
    fontWeight: "600",
  },
  label: {
    color: "#a98a7d",
    fontSize: 13,
  },
  pressed: {
    opacity: 0.7,
  },
});
