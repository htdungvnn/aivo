import { createLocaleProvider } from '@aivo/i18n/react';

import { getLocaleStorage } from '@/hooks/locale-storage';

export const LocaleProvider = createLocaleProvider(getLocaleStorage);
