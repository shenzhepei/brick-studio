import { beforeEach, describe, expect, it } from "vitest";
import i18n, { changeLanguage, LANGUAGE_STORAGE_KEY, resolveStoredLanguage } from "./i18n";

describe("runtime language", () => {
  beforeEach(() => localStorage.clear());

  it("defaults missing and invalid stored values to English", () => {
    expect(resolveStoredLanguage(null)).toBe("en");
    expect(resolveStoredLanguage("fr")).toBe("en");
  });

  it("restores Simplified Chinese when explicitly stored", () => {
    expect(resolveStoredLanguage("zh-CN")).toBe("zh-CN");
  });

  it("switches language and persists the explicit selection", async () => {
    await changeLanguage("zh-CN");
    expect(i18n.resolvedLanguage).toBe("zh-CN");
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("zh-CN");

    await changeLanguage("en");
    expect(i18n.resolvedLanguage).toBe("en");
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("en");
  });
});
