import { useEffect, useState } from "react";
import { policyPath, termsPath } from "@aivo/i18n/policy";
import type { ReactNode } from "react";
import { localeLabels, useLocale } from "@aivo/i18n/react";
import "./index.css";

function Icon({
  name,
  className = "",
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={style}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
      <h2 className="font-display text-[28px] lg:text-[40px] lg:leading-[48px] font-bold tracking-[-0.015em] text-white">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[18px] leading-[28px] text-[#9ca3af]">{subtitle}</p>
      )}
    </div>
  );
}

function Pill({
  children,
  active = false,
}: {
  children: ReactNode;
  active?: boolean;
}) {
  return (
    <span
      className={`px-3 py-1.5 rounded-full text-[12px] leading-[16px] font-semibold tracking-[0.05em] ${
        active
          ? "bg-[#ff6b00]/15 border border-[#ff6b00]/30 text-[#ff6b00]"
          : "bg-[#1a1c1f] border border-white/10 text-[#e2e4e9]"
      }`}
    >
      {children}
    </span>
  );
}

function PoseSkeleton() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      fill="none"
      viewBox="0 0 200 350"
    >
      {[
        [100, 80, 5],
        [78, 118, 4],
        [122, 118, 4],
        [72, 175, 4],
        [128, 175, 4],
        [78, 240, 4],
        [122, 240, 4],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#ff6b00" />
      ))}
      <path
        d="M100 80 L78 118 L72 175 L78 240 M100 80 L122 118 L128 175 L122 240 M78 118 L122 118 M72 175 L128 175"
        stroke="#ff6b00"
        strokeDasharray="4 3"
        strokeWidth="2.5"
      />
    </svg>
  );
}

function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <label
      className={`inline-flex items-center gap-2 text-[12px] font-semibold text-[#9ca3af] ${compact ? "" : "px-3 py-1.5 rounded-full bg-[#1a1c1f] border border-white/10"}`}
    >
      <Icon name="language" style={{ fontSize: 16 }} />
      <span className="sr-only">{t.languageLabel}</span>
      <select
        aria-label={t.languageLabel}
        value={locale}
        onChange={(e) => setLocale(e.target.value as typeof locale)}
        className="bg-transparent text-[#e2e4e9] outline-none cursor-pointer"
      >
        <option value="vi" className="bg-[#1a1c1f]">
          {localeLabels.vi}
        </option>
        <option value="en" className="bg-[#1a1c1f]">
          {localeLabels.en}
        </option>
      </select>
    </label>
  );
}

function App({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { locale, t } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const navLinks = [
    { href: "#features", label: t.nav.features },
    { href: "#how-it-works", label: t.nav.howItWorks },
    { href: "#ai-coach", label: t.nav.aiCoach },
    { href: "#nutrition", label: t.nav.nutrition },
    { href: "#faq", label: t.nav.faq },
  ];

  return (
    <div className="bg-[#111317] text-[#e2e4e9] font-body antialiased">
      {/* 1. Sticky Header */}
      <header className="sticky top-0 z-50 w-full bg-[#111317]/80 backdrop-blur-md border-b border-white/10">
        <div className="flex justify-between items-center max-w-7xl mx-auto px-6 py-4">
          <a
            className="flex items-center gap-2 font-display text-[20px] font-bold text-white tracking-tight"
            href="#"
          >
            <img
              src="/brand/aivo-logo.svg"
              alt="AIVO Logo"
              className="w-8 h-8 rounded-lg object-contain"
            />
            <span>AIVO</span>
          </a>
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-8"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                className="text-[14px] font-semibold text-[#9ca3af] hover:text-[#ff6b00] transition-colors"
                href={link.href}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <LanguageSwitcher compact />
            <a
              className="hidden md:inline-flex items-center justify-center px-4 py-2 rounded-full text-[14px] font-semibold text-[#9ca3af] hover:text-white transition-colors"
              href="/login"
            >
              {t.nav.signIn}
            </a>
            <a
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#ff6b00] text-white text-[14px] font-semibold primary-glow hover:bg-[#e55f00] active:scale-95 transition-all"
              href="#cta"
            >
              {t.nav.getStarted}
            </a>
            <button
              aria-expanded={menuOpen}
              aria-label={t.nav.menu}
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-white hover:bg-[#1a1c1f]"
              onClick={() => setMenuOpen(!menuOpen)}
              type="button"
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden bg-[#1a1c1f] border-t border-white/10 px-6 py-4 space-y-3 shadow-md">
            {navLinks.map((link) => (
              <a
                key={link.href}
                className="block py-2 text-[14px] font-semibold text-[#9ca3af] hover:text-[#ff6b00]"
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2 flex items-center gap-3">
              <a
                className="flex-1 text-center py-2.5 rounded-full bg-[#111317] border border-white/10 text-white text-[14px] font-semibold"
                href="/login"
                onClick={() => setMenuOpen(false)}
              >
                {t.nav.signIn}
              </a>
              <a
                className="flex-1 text-center py-2.5 rounded-full bg-[#ff6b00] text-white text-[14px] font-semibold"
                href="#cta"
                onClick={() => setMenuOpen(false)}
              >
                {t.nav.getStarted}
              </a>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 2. Hero */}
        <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32">
          <img
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover blur-sm opacity-40 pointer-events-none"
            src="/landing/hero-bg.jpg"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#111317]/70 via-[#111317]/60 to-[#111317] pointer-events-none" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#ff6b00]/15 blur-3xl" />
            <div className="absolute top-1/2 -left-24 w-80 h-80 rounded-full bg-[#ff6b00]/10 blur-3xl" />
          </div>
          <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ff6b00]/15 border border-[#ff6b00]/30 text-[#ff6b00] text-[12px] font-semibold tracking-[0.05em]">
                <Icon name="auto_awesome" style={{ fontSize: 16 }} />
                <span>{t.hero.badge}</span>
              </span>
              <h1 className="font-display text-[36px] leading-[42px] lg:text-[56px] lg:leading-[64px] font-bold tracking-[-0.02em] text-white">
                {t.hero.title}
              </h1>
              <p className="text-[18px] leading-[28px] text-[#9ca3af] max-w-xl mx-auto lg:mx-0">
                {t.hero.subtitle}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#ff6b00] text-white text-[14px] font-semibold primary-glow hover:bg-[#e55f00] active:scale-95 transition-all"
                  href="#cta"
                >
                  <span>{t.hero.getStarted}</span>
                  <Icon name="arrow_forward" style={{ fontSize: 18 }} />
                </a>
                <a
                  className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#1a1c1f] text-white border border-white/10 text-[14px] font-semibold hover:bg-[#282a2d] transition-colors"
                  href="#features"
                >
                  {t.hero.exploreFeatures}
                </a>
              </div>
            </div>

            {/* 3 Overlapping Smartphone Mockups */}
            <div className="lg:col-span-6 relative flex justify-center items-center min-h-[480px] sm:min-h-[540px]">
              {/* Phone 1: Health Dashboard */}
              <div className="hidden sm:block absolute left-0 lg:-left-4 top-12 w-56 rounded-xl bg-[#0c0e11] p-3 ambient-shadow border border-white/10 -rotate-6 z-10">
                <div className="rounded-lg bg-[#1a1c1f] p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#9ca3af]">
                      {t.hero.dashboard}
                    </span>
                    <Icon
                      name="monitoring"
                      className="text-[#ff6b00]"
                      style={{ fontSize: 18 }}
                    />
                  </div>
                  <div className="bg-[#0c0e11] rounded-lg p-3 space-y-1.5 border border-white/5">
                    <span className="text-[12px] font-semibold text-[#9ca3af]">
                      {t.hero.dailyActivity}
                    </span>
                    <div className="font-display text-[28px] text-white">
                      84%
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#282a2d] overflow-hidden">
                      <div className="h-full w-4/5 rounded-full bg-[#ff6b00]" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[#0c0e11] rounded-lg p-2.5 border border-white/5">
                      <span className="text-[12px] text-[#9ca3af] block">
                        {t.hero.active}
                      </span>
                      <span className="font-display text-[20px] text-white">
                        42m
                      </span>
                    </div>
                    <div className="bg-[#0c0e11] rounded-lg p-2.5 border border-white/5">
                      <span className="text-[12px] text-[#9ca3af] block">
                        {t.hero.goal}
                      </span>
                      <span className="font-display text-[20px] text-[#ff6b00]">
                        {t.hero.onTrack}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Phone 2: AI Workout Coach */}
              <div className="relative z-20 w-64 sm:w-72 rounded-xl bg-[#0c0e11] p-3 ambient-shadow-lg border border-white/15">
                <div className="relative rounded-lg overflow-hidden bg-[#111317] aspect-[9/16] flex flex-col justify-between p-4 text-white">
                  <img
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover opacity-55"
                    src="/landing/coach.jpg"
                  />
                  <PoseSkeleton />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-[#0c0e11]/70 backdrop-blur-md border border-white/10 text-[12px] font-semibold text-white">
                      {t.hero.aiCoach}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#ff6b00] text-white text-[12px] font-semibold">
                      {t.hero.live}
                    </span>
                  </div>
                  <div className="relative z-10 rounded-lg bg-[#0c0e11]/90 backdrop-blur-md border border-white/10 p-3 text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold text-[#9ca3af]">
                        {t.hero.squat}
                      </span>
                      <span className="font-display text-[20px] text-[#ff6b00]">
                        08 / 12
                      </span>
                    </div>
                    <p className="text-[14px] text-[#ffb693] mt-1 flex items-center gap-1">
                      <Icon name="check_circle" style={{ fontSize: 16 }} />
                      <span>{t.hero.keepBackNeutral}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Phone 3: AI Nutrition */}
              <div className="hidden sm:block absolute right-0 lg:-right-4 bottom-8 w-56 rounded-xl bg-[#0c0e11] p-3 ambient-shadow border border-white/10 rotate-6 z-10">
                <div className="rounded-lg bg-[#1a1c1f] p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#9ca3af]">
                      {t.hero.aiNutrition}
                    </span>
                    <Icon
                      name="restaurant"
                      className="text-[#ff6b00]"
                      style={{ fontSize: 18 }}
                    />
                  </div>
                  <div className="rounded-lg overflow-hidden h-24 bg-[#282a2d] flex items-center justify-center">
                    <Icon
                      name="photo_camera"
                      className="text-[#ffb693]"
                      style={{ fontSize: 32 }}
                    />
                  </div>
                  <div className="bg-[#0c0e11] rounded-lg p-2.5 space-y-1 border border-white/5">
                    <div className="flex justify-between items-center">
                      <span className="text-[12px] font-semibold text-[#9ca3af]">
                        {t.hero.estCalories}
                      </span>
                      <span className="text-[14px] font-semibold text-white">
                        {t.nutrition.kcal}
                      </span>
                    </div>
                    <div className="flex justify-between text-[12px] font-semibold text-[#9ca3af] pt-1">
                      <span>P: 35g</span>
                      <span>C: 65g</span>
                      <span>F: 15g</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Value Proposition */}
        <section className="py-20 lg:py-28 bg-[#0c0e11]" id="features">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading
              title={t.features.title}
              subtitle={t.features.subtitle}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 flex flex-col justify-between space-y-6 hover:-translate-y-1 transition-transform">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center">
                    <Icon name="calendar_month" />
                  </div>
                  <h3 className="font-display text-[20px] font-semibold text-white">
                    {t.features.cards.plans.title}
                  </h3>
                  <p className="text-[14px] leading-[20px] text-[#9ca3af]">
                    {t.features.cards.plans.description}
                  </p>
                </div>
                <div className="rounded-lg bg-[#111317] border border-white/5 p-3 space-y-2 text-[12px] font-semibold">
                  <div className="flex items-center justify-between text-[#9ca3af]">
                    <span>{t.features.cards.plans.mon}</span>
                    <span className="text-[#ffb693]">
                      {t.features.cards.plans.done}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-white">
                    <span>{t.features.cards.plans.wed}</span>
                    <span className="text-[#ff6b00]">
                      {t.features.cards.plans.today}
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 flex flex-col justify-between space-y-6 hover:-translate-y-1 transition-transform">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center">
                    <Icon name="videocam" />
                  </div>
                  <h3 className="font-display text-[20px] font-semibold text-white">
                    {t.features.cards.coach.title}
                  </h3>
                  <p className="text-[14px] leading-[20px] text-[#9ca3af]">
                    {t.features.cards.coach.description}
                  </p>
                </div>
                <div className="rounded-lg bg-[#111317] border border-white/5 p-3 flex items-center justify-between text-[12px] font-semibold">
                  <span className="text-white">
                    {t.features.cards.coach.repCounter}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#ff6b00]/20 text-[#ff6b00]">
                    08 / 12
                  </span>
                </div>
              </div>
              <div className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 flex flex-col justify-between space-y-6 hover:-translate-y-1 transition-transform">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center">
                    <Icon name="photo_camera" />
                  </div>
                  <h3 className="font-display text-[20px] font-semibold text-white">
                    {t.features.cards.nutrition.title}
                  </h3>
                  <p className="text-[14px] leading-[20px] text-[#9ca3af]">
                    {t.features.cards.nutrition.description}
                  </p>
                </div>
                <div className="rounded-lg bg-[#111317] border border-white/5 p-3 flex items-center justify-between text-[12px] font-semibold">
                  <span className="text-white">
                    {t.features.cards.nutrition.mealScan}
                  </span>
                  <span className="text-[#ffb693]">{t.nutrition.kcal}</span>
                </div>
              </div>
              <div className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 flex flex-col justify-between space-y-6 hover:-translate-y-1 transition-transform">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center">
                    <Icon name="monitoring" />
                  </div>
                  <h3 className="font-display text-[20px] font-semibold text-white">
                    {t.features.cards.progress.title}
                  </h3>
                  <p className="text-[14px] leading-[20px] text-[#9ca3af]">
                    {t.features.cards.progress.description}
                  </p>
                </div>
                <div className="rounded-lg bg-[#111317] border border-white/5 p-3 flex items-center gap-2 text-[12px] font-semibold">
                  <div className="flex-1 h-2 rounded-full bg-[#282a2d] overflow-hidden">
                    <div className="h-full w-3/4 rounded-full bg-[#ff6b00]" />
                  </div>
                  <span className="text-white">75%</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. How It Works */}
        <section className="py-20 lg:py-28 bg-[#111317]" id="how-it-works">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading title={t.howItWorks.title} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.howItWorks.steps.map((step, i) => (
                <div
                  key={step.title}
                  className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 space-y-3"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#ff6b00] text-white text-[14px] font-semibold">
                    {i + 1}
                  </span>
                  <h3 className="font-display text-[20px] font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="text-[14px] leading-[20px] text-[#9ca3af]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. AI Coach Showcase */}
        <section className="py-20 lg:py-28 bg-[#0c0e11]" id="ai-coach">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-72 sm:w-80 rounded-xl bg-[#1a1c1f] p-3.5 ambient-shadow-lg border border-white/15">
                <div className="relative rounded-lg overflow-hidden bg-[#111317] aspect-[9/16] flex flex-col justify-between p-4 text-white">
                  <img
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover opacity-55"
                    src="/landing/coach.jpg"
                  />
                  <PoseSkeleton />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#0c0e11]/75 backdrop-blur-md border border-white/10 text-[12px] font-semibold flex items-center gap-1.5 text-white">
                      <span className="w-2 h-2 rounded-full bg-[#ff6b00]" />
                      <span>04:18</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-[#0c0e11]/75 backdrop-blur-md border border-white/10 flex items-center justify-center text-white">
                        <Icon name="volume_up" style={{ fontSize: 16 }} />
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[#0c0e11]/75 backdrop-blur-md border border-white/10 flex items-center justify-center text-white">
                        <Icon name="pause" style={{ fontSize: 16 }} />
                      </span>
                    </div>
                  </div>
                  <div className="relative z-10 rounded-xl bg-[#0c0e11]/95 backdrop-blur-md border border-white/10 p-4 text-white space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[12px] font-semibold text-[#9ca3af] block">
                          {t.coach.exercise}
                        </span>
                        <span className="font-display text-[20px] font-semibold text-white">
                          {t.hero.squat}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[12px] font-semibold text-[#9ca3af] block">
                          {t.coach.reps}
                        </span>
                        <span className="font-display text-[28px] text-[#ff6b00]">
                          08 / 12
                        </span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-[#ffb693] text-[14px] font-semibold">
                      <Icon name="check_circle" style={{ fontSize: 18 }} />
                      <span>{t.coach.formHint}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-[28px] lg:text-[40px] lg:leading-[48px] font-bold tracking-[-0.015em] text-white">
                {t.coach.title}
              </h2>
              <p className="text-[18px] leading-[28px] text-[#9ca3af]">
                {t.coach.subtitle}
              </p>
              <ul className="space-y-4 pt-2">
                {t.coach.bullets.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <Icon
                      name="check_circle"
                      className="text-[#ff6b00] mt-0.5"
                    />
                    <div>
                      <span className="text-[14px] font-semibold text-white block">
                        {item.title}
                      </span>
                      <span className="text-[14px] text-[#9ca3af]">
                        {item.description}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl bg-[#1a1c1f] p-4 border border-white/10 flex items-center gap-3">
                <Icon name="verified_user" className="text-[#ff6b00]" />
                <p className="text-[14px] text-[#9ca3af]">
                  {t.coach.privacyNote}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. AI Nutrition Showcase */}
        <section className="py-20 lg:py-28 bg-[#111317]" id="nutrition">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-[28px] lg:text-[40px] lg:leading-[48px] font-bold tracking-[-0.015em] text-white">
                {t.nutrition.title}
              </h2>
              <p className="text-[18px] leading-[28px] text-[#9ca3af]">
                {t.nutrition.subtitle}
              </p>
              <ul className="space-y-3">
                {t.nutrition.bullets.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 text-[16px] text-[#e2e4e9]"
                  >
                    <Icon
                      name="check_circle"
                      className="text-[#ff6b00]"
                      style={{ fontSize: 20 }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-4">
                <span className="text-[12px] font-semibold text-[#9ca3af] block mb-3">
                  {t.nutrition.flowLabel}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {t.nutrition.flow.map((step, i) => (
                    <span key={step} className="inline-flex items-center gap-2">
                      <Pill active={i === 1 || i === 4}>{step}</Pill>
                      {i < t.nutrition.flow.length - 1 && (
                        <Icon
                          name="arrow_forward"
                          className="text-[#9ca3af]"
                          style={{ fontSize: 16 }}
                        />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-sm rounded-xl bg-[#1a1c1f] p-4 ambient-shadow-lg border border-white/10 space-y-4">
                <div className="rounded-lg overflow-hidden h-56 relative bg-gradient-to-br from-[#ff6b00]/25 via-[#7b3409]/30 to-[#111317] flex items-center justify-center">
                  <Icon
                    name="restaurant"
                    className="text-[#ffb693]/70"
                    style={{ fontSize: 64 }}
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0c0e11]/85 backdrop-blur-md border border-white/10 text-[12px] font-semibold text-white">
                    {t.nutrition.aiAnalysis}
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-[20px] font-semibold text-white">
                        {t.nutrition.mealName}
                      </h3>
                      <span className="text-[12px] text-[#9ca3af]">
                        {t.nutrition.estimateNote}
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#ff6b00]/20 text-[#ff6b00] text-[14px] font-semibold whitespace-nowrap">
                      {t.nutrition.kcal}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    {[
                      [t.nutrition.protein, "~35g"],
                      [t.nutrition.carbs, "~65g"],
                      [t.nutrition.fat, "~15g"],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg bg-[#111317] border border-white/5 p-3 text-center"
                      >
                        <span className="text-[12px] font-semibold text-[#9ca3af] block">
                          {label}
                        </span>
                        <span className="font-display text-[20px] font-semibold text-white">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Health Dashboard Showcase */}
        <section className="py-20 lg:py-28 bg-[#0c0e11]">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading
              title={t.dashboard.title}
              subtitle={t.dashboard.subtitle}
            />
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[12px] font-semibold text-[#9ca3af]">
                      {t.dashboard.overview}
                    </span>
                    <h3 className="font-display text-[20px] font-semibold text-white">
                      {t.dashboard.trends}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[12px] font-semibold">
                    <span className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#111317] border border-white/5">
                      <span className="w-2 h-2 rounded-full bg-[#ff6b00]" />
                      <span className="text-[#e2e4e9]">
                        {t.dashboard.weight}
                      </span>
                      <span className="text-[#ff6b00]">68.4 kg (-1.2)</span>
                    </span>
                    <span className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#111317] border border-white/5">
                      <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                      <span className="text-[#e2e4e9]">
                        {t.dashboard.muscle}
                      </span>
                      <span className="text-[#10b981]">42.8% (+1.4%)</span>
                    </span>
                    <span className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#111317] border border-white/5">
                      <span className="w-2 h-2 rounded-full bg-[#38bdf8]" />
                      <span className="text-[#e2e4e9]">
                        {t.dashboard.bodyFat}
                      </span>
                      <span className="text-[#38bdf8]">16.2% (-0.8%)</span>
                    </span>
                  </div>
                </div>
                <div className="relative pt-2">
                  <svg
                    className="w-full h-48 overflow-visible"
                    viewBox="0 0 600 180"
                    fill="none"
                    role="img"
                    aria-label={t.dashboard.trends}
                  >
                    <defs>
                      <linearGradient
                        id="grad-weight"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#ff6b00"
                          stopOpacity="0.28"
                        />
                        <stop
                          offset="100%"
                          stopColor="#ff6b00"
                          stopOpacity="0"
                        />
                      </linearGradient>
                      <linearGradient
                        id="grad-muscle"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#10b981"
                          stopOpacity="0.22"
                        />
                        <stop
                          offset="100%"
                          stopColor="#10b981"
                          stopOpacity="0"
                        />
                      </linearGradient>
                      <linearGradient id="grad-fat" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor="#38bdf8"
                          stopOpacity="0.22"
                        />
                        <stop
                          offset="100%"
                          stopColor="#38bdf8"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    {[25, 65, 105].map((y) => (
                      <line
                        key={y}
                        x1="40"
                        y1={y}
                        x2="580"
                        y2={y}
                        stroke="rgba(255,255,255,0.06)"
                        strokeDasharray="4 4"
                      />
                    ))}
                    <line
                      x1="40"
                      y1="145"
                      x2="580"
                      y2="145"
                      stroke="rgba(255,255,255,0.1)"
                    />
                    <text
                      x="32"
                      y="29"
                      fill="#9ca3af"
                      fontSize="10"
                      textAnchor="end"
                    >
                      {t.dashboard.high}
                    </text>
                    <text
                      x="32"
                      y="69"
                      fill="#9ca3af"
                      fontSize="10"
                      textAnchor="end"
                    >
                      {t.dashboard.mid}
                    </text>
                    <text
                      x="32"
                      y="109"
                      fill="#9ca3af"
                      fontSize="10"
                      textAnchor="end"
                    >
                      {t.dashboard.low}
                    </text>
                    {[
                      [55, t.dashboard.week1],
                      [225, t.dashboard.week2],
                      [395, t.dashboard.week3],
                      [565, t.dashboard.week4],
                    ].map(([x, label]) => (
                      <text
                        key={String(x)}
                        x={Number(x)}
                        y="166"
                        fill="#9ca3af"
                        fontSize="11"
                        textAnchor="middle"
                      >
                        {label}
                      </text>
                    ))}
                    <path
                      d="M 55 42 C 125 44, 165 56, 225 62 C 285 68, 335 76, 395 85 C 455 94, 505 98, 565 104 L 565 145 L 55 145 Z"
                      fill="url(#grad-weight)"
                    />
                    <path
                      d="M 55 112 C 125 108, 165 98, 225 92 C 285 86, 335 74, 395 66 C 455 58, 505 48, 565 42 L 565 145 L 55 145 Z"
                      fill="url(#grad-muscle)"
                    />
                    <path
                      d="M 55 78 C 125 82, 165 86, 225 95 C 285 104, 335 108, 395 115 C 455 122, 505 124, 565 128 L 565 145 L 55 145 Z"
                      fill="url(#grad-fat)"
                    />
                    <path
                      d="M 55 42 C 125 44, 165 56, 225 62 C 285 68, 335 76, 395 85 C 455 94, 505 98, 565 104"
                      stroke="#ff6b00"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 55 112 C 125 108, 165 98, 225 92 C 285 86, 335 74, 395 66 C 455 58, 505 48, 565 42"
                      stroke="#10b981"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 55 78 C 125 82, 165 86, 225 95 C 285 104, 335 108, 395 115 C 455 122, 505 124, 565 128"
                      stroke="#38bdf8"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="565"
                      cy="104"
                      r="5"
                      fill="#ff6b00"
                      stroke="#1a1c1f"
                      strokeWidth="2"
                    />
                    <circle
                      cx="565"
                      cy="42"
                      r="5"
                      fill="#10b981"
                      stroke="#1a1c1f"
                      strokeWidth="2"
                    />
                    <circle
                      cx="565"
                      cy="128"
                      r="5"
                      fill="#38bdf8"
                      stroke="#1a1c1f"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </div>
              <div className="md:col-span-5 grid grid-cols-1 gap-6">
                <div className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#9ca3af]">
                      {t.dashboard.fitnessGoal}
                    </span>
                    <span className="text-[14px] font-semibold text-[#ff6b00]">
                      82%
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-[#282a2d] overflow-hidden">
                    <div className="h-full w-4/5 rounded-full bg-[#ff6b00]" />
                  </div>
                  <p className="text-[14px] text-[#9ca3af]">
                    {t.dashboard.workoutsCompleted}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-[#1a1c1f] rounded-xl p-5 ambient-shadow border border-white/10 space-y-1">
                    <span className="text-[12px] font-semibold text-[#9ca3af]">
                      {t.dashboard.dailyActivity}
                    </span>
                    <div className="font-display text-[28px] text-white">
                      8,420
                    </div>
                    <span className="text-[14px] text-[#ffb693]">
                      {t.dashboard.stepsToday}
                    </span>
                  </div>
                  <div className="bg-[#1a1c1f] rounded-xl p-5 ambient-shadow border border-white/10 space-y-1">
                    <span className="text-[12px] font-semibold text-[#9ca3af]">
                      {t.dashboard.nutrition}
                    </span>
                    <div className="font-display text-[28px] text-white">
                      1,950
                    </div>
                    <span className="text-[14px] text-[#9ca3af]">
                      {t.dashboard.kcalLogged}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Daily AI Planner */}
        <section className="py-20 lg:py-28 bg-[#111317]">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-[28px] lg:text-[40px] lg:leading-[48px] font-bold tracking-[-0.015em] text-white">
                {t.planner.title}
              </h2>
              <p className="text-[18px] leading-[28px] text-[#9ca3af]">
                {t.planner.subtitle}
              </p>
            </div>
            <div className="lg:col-span-7">
              <div className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow-lg border border-white/10 space-y-4">
                {t.planner.items.map((item, i) => {
                  const isPending = i >= 2;
                  return (
                    <div
                      key={item.time}
                      className={`flex items-center justify-between p-4 rounded-xl border ${isPending ? "bg-[#1e2023] border-white/10" : "bg-[#111317] border-white/5"}`}
                    >
                      <div className="flex items-center gap-4">
                        <span className="w-10 h-10 rounded-lg bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center">
                          <Icon
                            name={
                              i === 0 || i === 2
                                ? "restaurant"
                                : i === 1
                                  ? "fitness_center"
                                  : "directions_walk"
                            }
                          />
                        </span>
                        <div>
                          <span className="text-[12px] font-semibold text-[#9ca3af] block">
                            {item.time}
                          </span>
                          <span className="text-[14px] font-semibold text-white">
                            {item.name}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3 py-1 rounded-full text-[12px] font-semibold ${isPending ? "bg-[#282a2d] text-[#9ca3af]" : "bg-[#ff6b00]/15 text-[#ffb693]"}`}
                        >
                          {item.status}
                        </span>
                        <button
                          className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors ${isPending ? "bg-[#ff6b00] text-white hover:bg-[#e55f00]" : "bg-[#1a1c1f] border border-white/10 text-[#e2e4e9]"}`}
                          type="button"
                        >
                          {item.action}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 9. Privacy & Trust */}
        <section className="py-20 lg:py-28 bg-[#0c0e11]">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading
              title={t.privacy.title}
              subtitle={t.privacy.subtitle}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {t.privacy.cards.map((card, i) => (
                <div
                  key={card.title}
                  className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 space-y-3"
                >
                  <span className="w-11 h-11 rounded-xl bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center">
                    <Icon
                      name={["privacy_tip", "videocam", "verified_user"][i]}
                    />
                  </span>
                  <h3 className="font-display text-[20px] font-semibold text-white">
                    {card.title}
                  </h3>
                  <p className="text-[14px] leading-[20px] text-[#9ca3af]">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10. Pricing */}
        <section className="py-20 lg:py-28 bg-[#111317]" id="pricing">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
              <Pill active>{t.pricing.badge}</Pill>
              <h2 className="font-display text-[28px] lg:text-[40px] lg:leading-[48px] font-bold tracking-[-0.015em] text-white">
                {t.pricing.title}
              </h2>
              <p className="text-[18px] leading-[28px] text-[#9ca3af]">
                {t.pricing.subtitle}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {t.pricing.plans.map((plan, i) => {
                const isPro = i === 1;
                const price = ["0đ", "99.000đ", "199.000đ"][i];
                return (
                  <div
                    key={plan.name}
                    className={`bg-[#1a1c1f] rounded-xl p-6 ${isPro ? "ambient-shadow-lg border-2 border-[#ff6b00]" : "ambient-shadow border border-white/10"} flex flex-col justify-between space-y-6`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-[20px] font-semibold text-white">
                          {plan.name}
                        </h3>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[12px] font-semibold ${isPro ? "bg-[#ff6b00] text-white" : i === 2 ? "bg-[#ff6b00]/15 border border-[#ff6b00]/30 text-[#ffb693]" : "bg-[#282a2d] text-[#9ca3af]"}`}
                        >
                          {plan.tag}
                        </span>
                      </div>
                      <div>
                        <div className="font-display text-[28px] text-white">
                          {price} {t.pricing.perMonth}
                        </div>
                        {isPro && (
                          <p className="text-[14px] text-[#ffb693] mt-1">
                            {t.pricing.perYear}
                          </p>
                        )}
                      </div>
                      <p className="text-[14px] text-[#9ca3af]">
                        {plan.description}
                      </p>
                      <ul className="space-y-3 pt-2 border-t border-white/10">
                        {plan.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2.5 text-[14px] text-[#e2e4e9]"
                          >
                            <Icon
                              name="check_circle"
                              className="text-[#ff6b00]"
                              style={{ fontSize: 18 }}
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <a
                      className={`w-full inline-flex items-center justify-center px-6 py-3 rounded-full text-[14px] font-semibold active:scale-95 transition-all ${
                        isPro
                          ? "bg-[#ff6b00] text-white primary-glow hover:bg-[#e55f00]"
                          : i === 2
                            ? "border border-white/15 text-white hover:bg-white/10"
                            : "bg-[#111317] text-white border border-white/10 hover:bg-[#282a2d]"
                      }`}
                      href="#cta"
                    >
                      {plan.cta}
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 11. Final CTA */}
        <section className="py-20 lg:py-28 bg-[#111317]" id="cta">
          <div className="max-w-7xl mx-auto px-6">
            <div className="rounded-xl bg-gradient-to-br from-[#ff6b00] to-[#cc5500] text-white p-10 lg:p-16 ambient-shadow-lg text-center space-y-6">
              <h2 className="font-display text-[28px] lg:text-[40px] lg:leading-[48px] font-bold text-white">
                {t.cta.title}
              </h2>
              <p className="text-[18px] leading-[28px] text-white/90 max-w-xl mx-auto">
                {t.cta.subtitle}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                <a
                  className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#111317] text-white text-[14px] font-semibold hover:bg-[#1a1c1f] active:scale-95 transition-all"
                  href="/login"
                >
                  {t.cta.primary}
                </a>
                <a
                  className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-full border border-white/40 text-white text-[14px] font-semibold hover:bg-white/10 active:scale-95 transition-all"
                  href="#how-it-works"
                >
                  {t.cta.secondary}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 12. FAQ */}
        <section className="py-20 lg:py-28 bg-[#0c0e11]" id="faq">
          <div className="max-w-3xl mx-auto px-6">
            <SectionHeading title={t.faq.title} />
            <div className="space-y-4">
              {t.faq.items.map((item, i) => {
                const expanded = openFaq === i;
                return (
                  <div
                    key={item.question}
                    className="bg-[#1a1c1f] rounded-xl border border-white/10 overflow-hidden"
                  >
                    <button
                      aria-expanded={expanded}
                      className="w-full flex items-center justify-between p-5 text-left text-[14px] font-semibold text-white"
                      onClick={() => setOpenFaq(expanded ? -1 : i)}
                      type="button"
                    >
                      <span>{item.question}</span>
                      <Icon
                        name="expand_more"
                        className={`transition-transform duration-200 ${expanded ? "rotate-180 text-[#ff6b00]" : "text-[#9ca3af]"}`}
                      />
                    </button>
                    {expanded && (
                      <div className="px-5 pb-5 text-[14px] text-[#9ca3af]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* 13. Footer */}
      <footer className="w-full bg-[#0c0e11] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10">
            <div className="space-y-3">
              <a
                className="inline-flex items-center gap-2 font-display text-[20px] font-bold text-white"
                href="#"
              >
                <img
                  src="/brand/aivo-logo.svg"
                  alt="AIVO Logo"
                  className="w-8 h-8 rounded-lg object-contain"
                />
                <span>AIVO</span>
              </a>
              <p className="text-[14px] text-[#9ca3af]">{t.footer.tagline}</p>
            </div>
            <div className="space-y-3">
              <h4 className="text-[14px] font-semibold text-white">
                {t.footer.product}
              </h4>
              <ul className="space-y-2 text-[14px] text-[#9ca3af]">
                <li>
                  <a
                    className="hover:text-[#ff6b00] transition-colors"
                    href="#features"
                  >
                    {t.nav.features}
                  </a>
                </li>
                <li>
                  <a
                    className="hover:text-[#ff6b00] transition-colors"
                    href="#ai-coach"
                  >
                    {t.nav.aiCoach}
                  </a>
                </li>
                <li>
                  <a
                    className="hover:text-[#ff6b00] transition-colors"
                    href="#nutrition"
                  >
                    {t.nav.nutrition}
                  </a>
                </li>
                <li>
                  <a
                    className="hover:text-[#ff6b00] transition-colors"
                    href="#how-it-works"
                  >
                    {t.nav.howItWorks}
                  </a>
                </li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="text-[14px] font-semibold text-white">
                {t.footer.resources}
              </h4>
              <ul className="space-y-2 text-[14px] text-[#9ca3af]">
                <li>
                  <a
                    className="hover:text-[#ff6b00] transition-colors"
                    href="#faq"
                  >
                    {t.nav.faq}
                  </a>
                </li>
                <li>
                  <a
                    className="hover:text-[#ff6b00] transition-colors"
                    href="#cta"
                  >
                    {t.footer.support}
                  </a>
                </li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="text-[14px] font-semibold text-white">
                {t.footer.legal}
              </h4>
              <ul className="space-y-2 text-[14px] text-[#9ca3af]">
                <li>
                  <a
                    className="hover:text-[#ff6b00] transition-colors"
                    href={policyPath(locale)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(policyPath(locale));
                    }}
                  >
                    {t.footer.privacyPolicy}
                  </a>
                </li>
                <li>
                  <a
                    className="hover:text-[#ff6b00] transition-colors"
                    href={termsPath(locale)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(termsPath(locale));
                    }}
                  >
                    {t.footer.terms}
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-[14px] text-[#9ca3af]">{t.footer.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
