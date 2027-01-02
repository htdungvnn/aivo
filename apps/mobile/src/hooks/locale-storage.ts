import * as SecureStore from "expo-secure-store";
import type { LocaleStorage } from "@aivo/i18n/react";

export const getLocaleStorage = (): LocaleStorage => SecureStore;
