import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { LanguageToggle } from '@/components/language-toggle';
import { LocaleProvider } from '@/components/locale-provider';
import { LoginScreen } from '@/auth/LoginScreen';

SplashScreen.preventAutoHideAsync();

function LoginContent() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <LanguageToggle />
      <LoginScreen onAuthenticated={() => undefined} />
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
