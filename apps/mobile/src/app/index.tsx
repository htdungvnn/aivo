import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, useColorScheme, Text, TouchableOpacity, View } from 'react-native';

import { LanguageToggle } from '@/components/language-toggle';
import { LocaleProvider } from '@/components/locale-provider';
import { LoginScreen } from '@/auth/LoginScreen';
import { restoreSession, signOut, type AuthResult } from '@/auth/client';

SplashScreen.preventAutoHideAsync();

type SessionState =
  | { status: 'checking' }
  | { status: 'signed-in'; session: Extract<AuthResult, { status: 'signed-in' }>['session'] };

function LoginContent() {
  const [auth, setAuth] = useState<SessionState>({ status: 'checking' });
  const colorScheme = useColorScheme();

  useEffect(() => {
    let active = true;
    void restoreSession().then((result) => {
      if (!active) return;
      setAuth(
        result.status === 'signed-in'
          ? { status: 'signed-in', session: result.session }
          : { status: 'checking' },
      );
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut();
    setAuth({ status: 'checking' });
  }, []);

  useEffect(() => {
    if (auth.status === 'checking') {
      const timer = setTimeout(() => void SplashScreen.hideAsync(), 300);
      return () => clearTimeout(timer);
    }
  }, [auth.status]);

  if (auth.status === 'checking') {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#ff6b00" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View style={styles.topBar}>
        <LanguageToggle />
        {auth.status === 'signed-in' ? (
          <>
            <Text style={styles.email} numberOfLines={1}>
              {auth.session.user.email}
            </Text>
            <TouchableOpacity onPress={() => void handleSignOut()} accessibilityRole="button">
              <Text style={styles.signOut}>Sign out</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </View>
      <LoginScreen
        onAuthenticated={(result) => {
          setAuth({ status: 'signed-in', session: result.session });
        }}
      />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111317',
  },
  topBar: {
    paddingHorizontal: 24,
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  email: {
    color: '#e2e4e9',
    fontSize: 13,
  },
  signOut: {
    color: '#ffb693',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default function LoginIndex() {
  return (
    <LocaleProvider>
      <LoginContent />
    </LocaleProvider>
  );
}
