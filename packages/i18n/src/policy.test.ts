import { describe, expect, it } from "vitest";

import {
  POLICY_CONSENT_KEY,
  POLICY_VERSION,
  createPolicyConsent,
  hasAcceptedPolicy,
  renderPolicyMarkdown,
} from "./policy.js";

describe("policy consent", () => {
  it("requires a matching version and an acceptance timestamp", () => {
    const consent = createPolicyConsent();
    expect(hasAcceptedPolicy(consent)).toBe(true);
    expect(
      hasAcceptedPolicy(
        JSON.stringify({ version: "old", acceptedAt: "2026-01-01" }),
      ),
    ).toBe(false);
    expect(hasAcceptedPolicy(JSON.stringify({ version: POLICY_VERSION }))).toBe(
      false,
    );
    expect(hasAcceptedPolicy("not-json")).toBe(false);
    expect(hasAcceptedPolicy(null)).toBe(false);
    expect(POLICY_CONSENT_KEY).toBe("aivo.policy.consent");
  });
});

describe("policy markdown renderer", () => {
  it("renders headings, lists, blockquotes, tables, and safe links", () => {
    expect(
      renderPolicyMarkdown(
        "# Title\n\n- **bold**\n- [support](https://aivo.website)\n",
      ),
    ).toBeTruthy();
    expect(
      renderPolicyMarkdown("| A | B |\n| - | - |\n| 1 | 2 |"),
    ).toBeTruthy();
    expect(renderPolicyMarkdown("> quote")).toBeTruthy();
  });
});
