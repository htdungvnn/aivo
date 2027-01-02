import type { PublicUser } from "@aivo/contracts";
import { useLocale } from "@aivo/i18n/react";

import { CommonLayout } from "./CommonLayout.tsx";

export function SignedInEmptyPage({
  user,
  onExit,
  exiting,
}: {
  user?: PublicUser;
  onExit: () => void;
  exiting?: boolean;
}) {
  const { t } = useLocale();

  return (
    <CommonLayout
      title={t.nav.dashboard}
      subtitle={t.auth.subtitle}
      userEmail={user?.email}
      exiting={exiting}
      onExit={onExit}
    />
  );
}
