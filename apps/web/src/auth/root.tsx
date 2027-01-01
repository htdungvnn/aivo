import { useState } from 'react';

import App from '../App.tsx';
import { LoginScreen } from './LoginScreen.tsx';
import { useAuthSession } from './use-auth-session.ts';

export function AuthRoot() {
  const auth = useAuthSession();
  const [forceLogin, setForceLogin] = useState(() => window.location.pathname === '/login');

  const navigateHome = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setForceLogin(false);
  };

  if (auth.status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#111317] text-[#9ca3af]">
        Checking session...
      </div>
    );
  }

  if (auth.status === 'signed-out' || auth.status === 'error' || forceLogin) {
    return <LoginScreen onSuccess={navigateHome} />;
  }

  return (
    <App
      auth={{
        ...auth,
        refresh: async () => {
          await auth.refresh();
          navigateHome();
        },
        signOut: async () => {
          await auth.signOut();
          setForceLogin(true);
        },
      }}
    />
  );
}
