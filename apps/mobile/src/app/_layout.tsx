import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { LocaleProvider } from '@/components/locale-provider';
import { LoginScreen } from '@/auth/LoginScreen';
import { restoreSession, signOut, type AuthResult } from '@/auth/client';

SplashScreen.preventAutoHideAsync();

function AuthGate() {
  const [auth, setAuth] = useState<AuthResult>({ status: 'signed-out' });
  const [checking, setChecking] = useState(true);
  const colorScheme = useColorScheme();

  useEffect(() => {
    let active = true;
    void restoreSession().then((result) => {
      if (!active) return;
      setAuth(result);
      setChecking(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut();
    setAuth({ status: 'signed-out' });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void SplashScreen.hideAsync(), 300);
    return () => clearTimeout(timer);
  }, [checking, auth.status]);

  if (checking) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#111317' }}>
        <ActivityIndicator color="#ff6b00" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      {auth.status === 'signed-in' ? (
        <>
          <View style={{ paddingHorizontal: 24, paddingTop: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: '#e2e4e9', fontSize: 13 }} numberOfLines={1}>
              {auth.session.user.email}
            </Text>
            <Text
              onPress={() => void handleSignOut()}
              style={{ color: '#ffb693', fontSize: 13, fontWeight: '600' }}
              accessibilityRole="button"
            >
              Sign out
            </Text>
          </View>
          <AppTabs />
        </>
      ) : (
        <LoginScreen
          onAuthenticated={(result) => {
            setAuth(result);
          }}
        />
      )}
    </ThemeProvider>
  );
}

export default function TabLayout() {
  return (
    <LocaleProvider>
      <AuthGate />
    </LocaleProvider>
  );
}
