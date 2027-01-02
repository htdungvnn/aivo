import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { LanguageToggle } from '@/components/language-toggle';
import { LocaleProvider } from '@/components/locale-provider';
import { PolicyConsentModal, usePolicyConsent } from '@/components/policy-consent';
import { LoginScreen } from '@/auth/LoginScreen';

SplashScreen.preventAutoHideAsync();

function LoginContent() {
  const colorScheme = useColorScheme();
  const { checking, needsConsent, accept, decline } = usePolicyConsent();

  useEffect(() => {
    if (!checking) void SplashScreen.hideAsync();
  }, [checking]);

  const onAuthenticated = useCallback(() => undefined, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <LanguageToggle />
      <LoginScreen onAuthenticated={onAuthenticated} />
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
