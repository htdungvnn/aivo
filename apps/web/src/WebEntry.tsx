import { lazy, Suspense } from "react";
import LandingPage from "./landing/LandingPage";

// Keep sign-in code and session requests out of the public landing page.
const AuthenticatedApp = lazy(() => import("./AuthenticatedApp"));

export default function WebEntry() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return <LandingPage />;
  if (path === "/login" || path === "/app") {
    return (
      <Suspense
        fallback={
          <p className="p-8 text-muted" role="status">
            Loading sign-in…
          </p>
        }
      >
        <AuthenticatedApp />
      </Suspense>
    );
  }
  return (
    <main className="grid min-h-svh place-content-center gap-6 p-6 text-center">
      <h1 className="font-display text-4xl font-bold">Page not found</h1>
      <a
        className="rounded-lg bg-brand px-6 py-3 font-semibold text-surface"
        href="/"
      >
        Back to AIVO
      </a>
    </main>
  );
}
