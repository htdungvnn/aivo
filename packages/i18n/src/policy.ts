import { createElement, type ReactNode } from "react";

import { isLocale } from "./index.js";
import { resolveInitialLocale } from "./react.js";

export const POLICY_VERSION = "draft-2026-12-30";
export const POLICY_CONSENT_KEY = "aivo.policy.consent";

export type PolicyConsent = {
  version: string;
  acceptedAt: string;
};

export function hasAcceptedPolicy(
  stored: string | null | undefined,
  version: string = POLICY_VERSION,
): boolean {
  if (!stored) return false;
  try {
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return false;
    const candidate = parsed as Partial<PolicyConsent>;
    return (
      candidate.version === version && typeof candidate.acceptedAt === "string"
    );
  } catch {
    return false;
  }
}

export function createPolicyConsent(version: string = POLICY_VERSION): string {
  return JSON.stringify({
    version,
    acceptedAt: new Date().toISOString(),
  } satisfies PolicyConsent);
}

const INLINE_PATTERN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|`[^`]+`)/g;

function renderInline(text: string): ReactNode[] {
  return text
    .split(INLINE_PATTERN)
    .filter(Boolean)
    .map((segment, index) => {
      if (segment.startsWith("**") && segment.endsWith("**")) {
        return createElement("strong", { key: index }, segment.slice(2, -2));
      }
      const link = /^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/.exec(segment);
      if (link) {
        return createElement(
          "a",
          {
            key: index,
            href: link[2],
            target: "_blank",
            rel: "noopener noreferrer",
          },
          link[1],
        );
      }
      if (segment.startsWith("`") && segment.endsWith("`")) {
        return createElement("code", { key: index }, segment.slice(1, -1));
      }
      return segment;
    });
}

type ListKind = "ul" | "ol";

export function renderPolicyMarkdown(markdown: string): ReactNode[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const nodes: ReactNode[] = [];
  let index = 0;
  let key = 0;

  while (index < lines.length) {
    const line = lines[index]?.trim() ?? "";
    if (!line) {
      index += 1;
      continue;
    }

    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (
        index < lines.length &&
        (lines[index]?.trim() ?? "").startsWith("|")
      ) {
        const cells = (lines[index] ?? "")
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());
        if (!cells.every((cell) => /^:?-+:?$/.test(cell))) rows.push(cells);
        index += 1;
      }
      const [header, ...body] = rows;
      if (header !== undefined) {
        nodes.push(
          createElement(
            "table",
            { key: key++ },
            createElement(
              "thead",
              null,
              createElement(
                "tr",
                null,
                ...header.map((cell, i) =>
                  createElement("th", { key: i }, renderInline(cell)),
                ),
              ),
            ),
            createElement(
              "tbody",
              null,
              ...body.map((row, rowIndex) =>
                createElement(
                  "tr",
                  { key: rowIndex },
                  ...header.map((_, colIndex) =>
                    createElement(
                      "td",
                      { key: colIndex },
                      renderInline(row[colIndex] ?? ""),
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      }
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading && heading[1]) {
      nodes.push(
        createElement(
          `h${heading[1].length}`,
          { key: key++ },
          renderInline(heading[2] ?? ""),
        ),
      );
      index += 1;
      continue;
    }

    if (line.startsWith("- ") || /^\d+\.\s/.test(line)) {
      const listKind: ListKind = line.startsWith("- ") ? "ul" : "ol";
      const items: ReactNode[] = [];
      const itemPattern = listKind === "ul" ? /^-\s+(.*)$/ : /^\d+\.\s+(.*)$/;
      while (index < lines.length) {
        const match = itemPattern.exec((lines[index] ?? "").trim());
        if (!match) break;
        items.push(
          createElement(
            "li",
            { key: items.length },
            renderInline(match[1] ?? ""),
          ),
        );
        index += 1;
      }
      nodes.push(createElement(listKind, { key: key++ }, ...items));
      continue;
    }

    if (line.startsWith("---")) {
      nodes.push(createElement("hr", { key: key++ }));
      index += 1;
      continue;
    }

    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (
        index < lines.length &&
        (lines[index] ?? "").trim().startsWith(">")
      ) {
        quote.push((lines[index] ?? "").trim().replace(/^>\s?/, ""));
        index += 1;
      }
      nodes.push(
        createElement(
          "blockquote",
          { key: key++ },
          ...quote.map((text, i) =>
            createElement("p", { key: i }, renderInline(text)),
          ),
        ),
      );
      continue;
    }

    const paragraph: string[] = [];
    while (
      index < lines.length &&
      (lines[index] ?? "").trim() !== "" &&
      !/^(#{1,4}\s|>|---|\||-\s|\d+\.\s)/.test((lines[index] ?? "").trim())
    ) {
      paragraph.push((lines[index] ?? "").trim());
      index += 1;
    }
    nodes.push(
      createElement("p", { key: key++ }, renderInline(paragraph.join(" "))),
    );
  }

  return nodes;
}

export function policyPath(
  locale: string,
): "/privacy" | "/chinh-sach-quyen-rieng-tu" {
  return resolveInitialLocale(locale) === "vi"
    ? "/chinh-sach-quyen-rieng-tu"
    : "/privacy";
}

export function termsPath(locale: string): "/dieu-khoan-dich-vu" | "/terms" {
  return resolveInitialLocale(locale) === "vi"
    ? "/dieu-khoan-dich-vu"
    : "/terms";
}

export const POLICY_ROUTES = [
  "/privacy",
  "/terms",
  "/chinh-sach-quyen-rieng-tu",
  "/dieu-khoan-dich-vu",
] as const;

export function isValidLocale(value: string | null | undefined): boolean {
  return isLocale(value);
}
