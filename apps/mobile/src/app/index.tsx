import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

import { LanguageToggle } from '@/components/language-toggle';
import { LocaleProvider } from '@/components/locale-provider';
import { PolicyConsentModal, usePolicyConsent } from '@/components/policy-consent';
import { SignedInEmptyPage } from '@/components/SignedInEmptyPage';
import { LoginScreen } from '@/auth/LoginScreen';
import { getStoredSessionToken } from '@/auth/client';

SplashScreen.preventAutoHideAsync();

function LoginContent() {
  const colorScheme = useColorScheme();
  const { checking, needsConsent, accept, decline } = usePolicyConsent();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    if (!checking) void SplashScreen.hideAsync();
  }, [checking]);

  useEffect(() => {
    let active = true;
    void getStoredSessionToken().then((token) => {
      if (active) setSignedIn(Boolean(token));
    });
    return () => {
      active = false;
    };
  }, []);

  const onAuthenticated = useCallback(() => {
    setSignedIn(true);
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <LanguageToggle />
      {signedIn ? (
        <SignedInEmptyPage onExit={() => setSignedIn(false)} />
      ) : (
        <LoginScreen onAuthenticated={onAuthenticated} />
      )}
      <PolicyConsentModal visible={!checking && needsConsent} onAccept={accept} onDecline={decline} />
    </ThemeProvider>
  );
}

export default function LoginIndex() {
  return (
    <LocaleProvider>
      <LoginContent />
    </LocaleProvider>
  );
}
