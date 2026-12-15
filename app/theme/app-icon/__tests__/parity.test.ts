// @vitest-environment node
import { describe, expect, it } from "vitest";

import { presetDraft } from "../../custom/__tests__/fixtures";
import { setDeclaration } from "../../custom/declarations";
import { iconConfigOf } from "../draft";
import parity from "../parity.json";
import { appIconSvg } from "../svg";

describe("the preview against the cases the server renderer is held to", () => {
  it.each(parity.cases.map((entry) => [entry.id, entry] as const))("%s", (_id, entry) => {
    if (entry.preset !== "dark" && entry.preset !== "midnight" && entry.preset !== "ocean") {
      throw new Error(`unknown preset ${entry.preset}`);
    }
    if (entry.purpose !== "any" && entry.purpose !== "maskable") throw new Error(`unknown purpose ${entry.purpose}`);
    const base = presetDraft(entry.preset);
    const tokenFile = Object.entries(entry.tokens).reduce((css, [name, value]) => setDeclaration(css, name, value), "");
    const draft = {
      ...base,
      files: { ...base.files, "app-icon.css": entry.text, "tokens/parity.css": tokenFile },
    };
    expect(appIconSvg(iconConfigOf(draft), entry.purpose, entry.size)).toBe(entry.svg);
  });
});
