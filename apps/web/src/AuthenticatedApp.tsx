import App from "./App";
import { AuthGate } from "./auth/AuthGate";

export default function AuthenticatedApp() {
  return (
    <AuthGate>
      <App />
    </AuthGate>
  );
}
