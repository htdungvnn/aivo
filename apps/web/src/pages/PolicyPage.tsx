import { useLocale } from "@aivo/i18n/react";
import { renderPolicyMarkdown } from "@aivo/i18n/policy";
import { POLICY_CONTENT } from "../policy.ts";

export function PolicyPage() {
  const { t } = useLocale();

  return (
    <div className="min-h-screen bg-[#111317] text-[#e2e4e9]">
      <header className="w-full px-6 md:px-12 py-6 max-w-7xl mx-auto flex justify-between items-center">
        <a href="/" className="inline-flex items-center" aria-label="AIVO">
          <img
            src="/brand/aivo-lockup.svg"
            alt="AIVO Health Intelligence"
            className="h-8 w-auto object-contain"
          />
        </a>
        <a
          href="/"
          className="text-[14px] font-semibold text-[#b0b4ba] hover:text-white transition-colors"
        >
          {t.footer.product}
        </a>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-8 p-4 rounded-lg bg-[#2a1a12] border border-[#ff6b00]/40 text-[14px] text-[#ffb693]">
          <strong>{t.auth.policyDraft}</strong> — {t.auth.policyNotice}
        </div>
        <article className="policy-content space-y-4 text-[15px] leading-[24px] text-[#d3d6dc]">
          {renderPolicyMarkdown(POLICY_CONTENT)}
        </article>
      </main>

      <footer className="w-full px-6 md:px-12 py-6 max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4 text-[14px] text-[#e2bfb0]">
        <p>© 2025 AIVO Health Intelligence. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <a href="/privacy" className="hover:text-white">
            {t.footer.privacyPolicy}
          </a>
          <a href="/terms" className="hover:text-white">
            {t.footer.terms}
          </a>
        </div>
      </footer>
    </div>
  );
}
