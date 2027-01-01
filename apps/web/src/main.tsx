import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createLocaleProvider } from '@aivo/i18n/react';
import './index.css';
import { AuthRoot } from './auth/root.tsx';

const LocaleProvider = createLocaleProvider();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocaleProvider>
      <AuthRoot />
    </LocaleProvider>
  </StrictMode>,
);
