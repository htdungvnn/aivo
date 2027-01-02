import { useLocale } from "@aivo/i18n/react";
import type { ReactNode } from "react";

import { signOutOnWeb } from "./sign-out.ts";

const SIDEBAR_PRIMARY = [
  { icon: "dashboard", key: "dashboard" },
  { icon: "fitness_center", key: "fitness" },
  { icon: "restaurant", key: "nutrition" },
  { icon: "self_improvement", key: "wellness" },
  { icon: "flag", key: "goals" },
  { icon: "assessment", key: "reports" },
] as const;

type CommonLayoutProps = {
  title: string;
  subtitle?: string;
  userEmail?: string;
  exiting?: boolean;
  onExit: () => void;
  children?: ReactNode;
};

export function CommonLayout({
  title,
  subtitle,
  userEmail,
  exiting,
  onExit,
  children,
}: CommonLayoutProps) {
  const { t, locale, toggleLocale } = useLocale();
  const nav = t.nav;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#111317] text-[#e2e2e6]">
      <aside className="flex h-screen w-64 shrink-0 flex-col justify-between border-r border-[#5a4136] bg-[#1a1c1f] p-4">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3 px-2 pt-1">
            <img
              src="/brand/aivo-lockup.svg"
              alt="AIVO"
              className="h-8 w-auto object-contain"
            />
          </div>
          <nav aria-label="Main Navigation" className="flex flex-col gap-1">
            {SIDEBAR_PRIMARY.map((item, index) => (
              <a
                key={item.key}
                href="#"
                aria-current={index === 0 ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 active:scale-[0.98] ${
                  index === 0
                    ? "bg-[#7b3409] font-semibold text-[#ffb693]"
                    : "text-[#e2bfb0] hover:bg-[#282a2d] hover:text-[#e2e2e6]"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {item.icon}
                </span>
                <span className="text-[14px] font-semibold leading-[20px] tracking-[0.02em]">
                  {nav[item.key]}
                </span>
              </a>
            ))}
          </nav>
        </div>
        <div className="flex flex-col gap-1 border-t border-[#5a4136] pt-4">
          <a
            href="#"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#e2bfb0] hover:bg-[#282a2d] hover:text-[#e2e2e6] transition-all duration-200 active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[20px]">
              settings
            </span>
            <span className="text-[14px] font-semibold leading-[20px] tracking-[0.02em]">
              {nav.settings}
            </span>
          </a>
          <button
            type="button"
            disabled={exiting}
            onClick={() => {
              void signOutOnWeb().finally(onExit);
            }}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[#e2bfb0] hover:bg-[#282a2d] hover:text-[#e2e2e6] transition-all duration-200 active:scale-[0.98] disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[20px]">
              logout
            </span>
            <span className="truncate text-[14px] leading-[20px]">
              {userEmail ?? t.auth.signOut}
            </span>
          </button>
        </div>
      </aside>

      <div className="flex h-screen flex-1 flex-col overflow-hidden bg-[#111317]">
        <header className="flex w-full shrink-0 items-center justify-between border-b border-[#5a4136] bg-[#111317] px-6 py-4">
          <div className="flex flex-col">
            <h1 className="font-display text-[28px] font-semibold leading-[36px] tracking-[-0.01em] text-[#e2e2e6]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[14px] leading-[20px] text-[#e2bfb0]">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-[#5a4136] bg-[#1a1c1f] px-4 py-2 text-[#e2e2e6] hover:bg-[#282a2d] transition-all duration-200 active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[18px] text-[#ff6b00]">
                calendar_today
              </span>
              <span className="text-[14px] font-semibold leading-[20px] tracking-[0.02em]">
                {nav.dateRange}
              </span>
            </button>
            <button
              type="button"
              aria-label={nav.notifications}
              className="rounded-lg p-2 text-[#e2bfb0] hover:bg-[#282a2d] hover:text-[#e2e2e6] transition-all duration-200 active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[22px]">
                notifications
              </span>
            </button>
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t.languageLabel}
              className="rounded-lg px-3 py-2 text-[12px] font-semibold tracking-[0.05em] text-[#ffb693] hover:bg-[#282a2d] transition-all duration-200"
            >
              {locale === "vi" ? "EN" : "VI"}
            </button>
            <button
              type="button"
              aria-label={t.auth.signOut}
              onClick={() => {
                void signOutOnWeb().finally(onExit);
              }}
              disabled={exiting}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#5a4136] bg-[#282a2d] text-[#e2e2e6] hover:border-[#ff6b00] transition-all duration-200 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[22px] text-[#e2bfb0]">
                account_circle
              </span>
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          {children ?? (
            <div className="flex h-full w-full items-center justify-center rounded-xl border-2 border-dashed border-[#5a4136] bg-[#0c0e11]/40">
              <p className="text-[16px] leading-[24px] text-[#e2bfb0]">
                Common Layout — Content Area
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
