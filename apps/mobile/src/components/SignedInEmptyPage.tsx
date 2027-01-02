import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useLocale } from '@aivo/i18n/react';

import { signOut } from '@/auth/client';

export function SignedInEmptyPage({ onExit }: { onExit: () => void }) {
  const { t } = useLocale();
  const [exiting, setExiting] = useState(false);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.exitButton}
        disabled={exiting}
        onPress={() => {
          setExiting(true);
          void signOut().finally(() => {
            setExiting(false);
            onExit();
          });
        }}
        accessibilityRole="button"
      >
        {exiting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.exitLabel}>{t.auth.signOut}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111317',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  exitButton: {
    height: 48,
    minWidth: 140,
    paddingHorizontal: 28,
    borderRadius: 24,
    backgroundColor: '#ff6b00',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exitLabel: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});
