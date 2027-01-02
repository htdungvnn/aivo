import { describe, expect, it } from "vitest";

import {
  defaultLocale,
  formatMessage,
  isLocale,
  localeLabels,
  locales,
  messages,
} from "./index.js";
import { resolveInitialLocale } from "./react.js";

describe("i18n", () => {
  it("defaults to Vietnamese", () => {
    expect(defaultLocale).toBe("vi");
    expect(locales).toEqual(["vi", "en"]);
  });

  it("supports exactly vi and en with complete matching message sets", () => {
    expect(isLocale("vi")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(null)).toBe(false);

    const viKeys = Object.keys(messages.vi).sort();
    expect(Object.keys(messages.en).sort()).toEqual(viKeys);
    expect(localeLabels.vi).toBeTruthy();
    expect(localeLabels.en).toBeTruthy();
  });

  it("resolves persisted locale safely and falls back to default", () => {
    expect(resolveInitialLocale("en")).toBe("en");
    expect(resolveInitialLocale("vi")).toBe("vi");
    expect(resolveInitialLocale("invalid")).toBe("vi");
    expect(resolveInitialLocale(null)).toBe("vi");
    expect(resolveInitialLocale(undefined)).toBe("vi");
  });

  it("formats interpolated values in both locales", () => {
    expect(
      formatMessage(messages.vi.editInstructions, {
        file: "a.tsx",
        feature: "HMR",
      }),
    ).toBe("Chỉnh sửa a.tsx và lưu để kiểm tra HMR");
    expect(
      formatMessage(messages.en.editInstructions, {
        file: "a.tsx",
        feature: "HMR",
      }),
    ).toBe("Edit a.tsx and save to test HMR");
    expect(messages.vi.count(3)).toBe("Số lượt bấm: 3");
    expect(messages.en.count(3)).toBe("Count is 3");
  });
});
