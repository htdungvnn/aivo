import { useEffect, useState } from 'react';

import { POLICY_ROUTES } from '@aivo/i18n/policy';

import App from '../App.tsx';
import { PolicyPage } from '../pages/PolicyPage.tsx';
import { LoginScreen } from './LoginScreen.tsx';
import { useAuthSession } from './use-auth-session.ts';

function isPolicyRoute(pathname: string): boolean {
  return (POLICY_ROUTES as readonly string[]).includes(pathname);
}

export function AuthRoot() {
  const auth = useAuthSession();
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [forceLogin, setForceLogin] = useState(() => window.location.pathname === '/login');

  const navigate = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setPathname(path);
    setForceLogin(false);
  };

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
      setForceLogin(window.location.pathname === '/login');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (isPolicyRoute(pathname)) {
    return <PolicyPage />;
  }

  if (auth.status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#111317] text-[#9ca3af]">
        Checking session...
      </div>
    );
  }

  if (auth.status === 'signed-out' || auth.status === 'error' || forceLogin) {
    return <LoginScreen onSuccess={() => navigate('/')} />;
  }

  return (
    <App
      auth={{
        ...auth,
        refresh: async () => {
          await auth.refresh();
          navigate('/');
        },
        signOut: async () => {
          await auth.signOut();
          setForceLogin(true);
        },
      }}
      onNavigate={navigate}
    />
  );
}
