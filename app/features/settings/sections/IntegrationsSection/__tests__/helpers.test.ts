import { describe, it, expect, beforeAll } from "vitest";

import i18n from "@modules/i18n";

import enSettings from "@modules/i18n/messages/en/settings.json";

import { acoustidAttentionOf, buildRedirectUri, previewName, sameOrder } from "../helpers";

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

describe("acoustidAttentionOf", () => {
  it("warns about a user key that will soon be needed, and flags a missing or refused one as a problem", () => {
    expect(acoustidAttentionOf("ACOUSTID_USER_KEY_SOON")?.tone).toBe("warning");
    expect(acoustidAttentionOf("ACOUSTID_USER_KEY_MISSING")?.tone).toBe("danger");
    expect(acoustidAttentionOf("ACOUSTID_USER_KEY_REFUSED")?.tone).toBe("danger");
  });

  it("asks for nothing while AcoustID is ready or before its state is known", () => {
    expect(acoustidAttentionOf("ACOUSTID_READY")).toBeNull();
    expect(acoustidAttentionOf(undefined)).toBeNull();
  });
});

describe("sameOrder", () => {
  it("holds only for the same keys in the same places", () => {
    expect(sameOrder(["plex", "navidrome"], ["plex", "navidrome"])).toBe(true);
    expect(sameOrder(["navidrome", "plex"], ["plex", "navidrome"])).toBe(false);
  });

  it("does not hold when one order is a prefix of the other", () => {
    expect(sameOrder(["plex"], ["plex", "navidrome"])).toBe(false);
    expect(sameOrder(["plex", "navidrome"], ["plex"])).toBe(false);
  });
});

describe("buildRedirectUri", () => {
  it("returns an empty string when no base url is given", () => {
    expect(buildRedirectUri("")).toBe("");
  });

  it("appends the spotify callback path to the base url", () => {
    expect(buildRedirectUri("https://app.example.com")).toBe("https://app.example.com/api/auth/spotify/callback");
  });

  it("strips a single trailing slash before appending the callback path", () => {
    expect(buildRedirectUri("https://app.example.com/")).toBe("https://app.example.com/api/auth/spotify/callback");
  });
});

describe("previewName", () => {
  const base = enSettings.plex.previewSampleName;

  it("returns the base sample name when the affix is off", () => {
    expect(previewName("off", " - ", "alice")).toBe(base);
  });

  it("returns the base sample name when the username is empty", () => {
    expect(previewName("prefix", " - ", "")).toBe(base);
  });

  it("prepends the username and separator for a prefix affix", () => {
    expect(previewName("prefix", " - ", "alice")).toBe(`alice - ${base}`);
  });

  it("appends the separator and username for a suffix affix", () => {
    expect(previewName("suffix", " - ", "alice")).toBe(`${base} - alice`);
  });
});
