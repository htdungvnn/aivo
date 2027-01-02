import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

import {
  defaultLocale,
  isLocale,
  messages,
  type Locale,
  type Messages,
} from "./index.js";

export const LOCALE_STORAGE_KEY = "aivo.locale";

export type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: Messages;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export type LocaleStorage = {
  getItem: (
    key: string,
  ) => string | null | undefined | Promise<string | null | undefined>;
  setItem: (key: string, value: string) => void | Promise<void>;
};

function createBrowserStorage(): LocaleStorage | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function resolveInitialLocale(stored?: string | null): Locale {
  return isLocale(stored) ? stored : defaultLocale;
}

export function createLocaleProvider(
  getStorage: () => LocaleStorage | undefined = createBrowserStorage,
) {
  return function LocaleProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>(defaultLocale);

    useEffect(() => {
      let active = true;
      const storage = getStorage();
      if (!storage) return;
      Promise.resolve(storage.getItem(LOCALE_STORAGE_KEY)).then((stored) => {
        if (!active) return;
        setLocaleState(resolveInitialLocale(stored));
      });
      return () => {
        active = false;
      };
    }, [getStorage]);

    const setLocale = (next: Locale) => {
      setLocaleState(next);
      const storage = getStorage();
      if (storage)
        void Promise.resolve(storage.setItem(LOCALE_STORAGE_KEY, next));
    };

    const value = useMemo<LocaleContextValue>(
      () => ({
        locale,
        setLocale,
        toggleLocale: () => setLocale(locale === "vi" ? "en" : "vi"),
        t: messages[locale],
      }),
      [locale, getStorage],
    );

    return createElement(LocaleContext.Provider, { value }, children);
  };
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}
