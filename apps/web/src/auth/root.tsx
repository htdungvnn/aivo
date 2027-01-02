import { useEffect, useState } from "react";

import App from "../App.tsx";
import { POLICY_ROUTES } from "@aivo/i18n/policy";

import { PolicyPage } from "../pages/PolicyPage.tsx";
import { LoginScreen } from "./LoginScreen.tsx";
import { SignedInEmptyPage } from "./SignedInEmptyPage.tsx";
import { useAuthSession } from "./use-auth-session.ts";

function isPolicyRoute(pathname: string): boolean {
  return (POLICY_ROUTES as readonly string[]).includes(pathname);
}

export function AuthRoot() {
  const auth = useAuthSession();
  const [pathname, setPathname] = useState(() => window.location.pathname);

  const navigate = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
    setPathname(path);
  };

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  if (isPolicyRoute(pathname)) {
    return <PolicyPage />;
  }

  if (auth.status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#111317] text-[#9ca3af]">
        Checking session...
      </div>
    );
  }

  if (auth.status === "signed-in") {
    return (
      <SignedInEmptyPage
        user={auth.user}
        onExit={() => {
          void auth.signOut().then(() => navigate("/"));
        }}
      />
    );
  }

  if (pathname === "/login") {
    return <LoginScreen onSuccess={() => navigate("/")} />;
  }

  return <App onNavigate={navigate} />;
}
