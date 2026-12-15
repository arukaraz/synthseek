import { writeFileSync } from "node:fs";
import path from "node:path";

import { iconConfigOf } from "../app/theme/app-icon/draft";
import { appIconSvg } from "../app/theme/app-icon/svg";
import type { AppIconPurpose } from "../app/theme/app-icon/types";
import type { ThemePresetId } from "../app/theme/contract";
import { setDeclaration } from "../app/theme/custom/declarations";
import type { ThemeDraft } from "../app/theme/custom/types";

const OUTPUT = path.resolve(import.meta.dirname, "../app/theme/app-icon/parity.json");
const SIZE = 192;
const TOKEN_FILE = "tokens/parity.css";

const CASES: readonly {
  id: string;
  preset: ThemePresetId;
  text: string;
  purpose: AppIconPurpose;
  tokens?: Readonly<Record<string, string>>;
}[] = [
  { id: "dark-default-any", preset: "dark", text: "", purpose: "any" },
  { id: "dark-default-maskable", preset: "dark", text: "", purpose: "maskable" },
  { id: "midnight-default-any", preset: "midnight", text: "", purpose: "any" },
  { id: "ocean-default-maskable", preset: "ocean", text: "", purpose: "maskable" },
  {
    id: "radial-grid-ring-stroke",
    preset: "dark",
    text: "@app-icon {\n  --background: radial;\n  --background-x: 30%;\n  --texture: grid;\n  --ring: on;\n  --stroke: on;\n  --glow: on;\n  --logo-rotate: 12deg;\n  --corner-radius: 40%;\n}\n",
    purpose: "any",
  },
  {
    id: "solid-dots-hex",
    preset: "ocean",
    text: "@app-icon {\n  --background: solid;\n  --background-color-1: #1a2b3c;\n  --texture: dots;\n  --halo-1-color: #c0ffee80;\n  --logo-fill: solid;\n  --logo-color-1: #fafafa;\n  --glass: off;\n}\n",
    purpose: "maskable",
  },
  {
    id: "lines-token-colors",
    preset: "midnight",
    text: "@app-icon {\n  --texture: lines;\n  --halo-2: off;\n  --shadow: off;\n  --ring-color: var(--color-accent-500);\n  --logo-size: 60%;\n  --logo-x: -5%;\n}\n",
    purpose: "any",
  },
  {
    id: "custom-token-values",
    preset: "dark",
    text: "@app-icon {\n  --background: linear;\n  --ring: on;\n  --ring-color: var(--color-accent-500);\n}\n",
    purpose: "any",
    tokens: {
      "--color-primary-500": "oklch(0.62 0.19 25)",
      "--surface-bg-overlay": "#1f2a44",
      "--color-accent-500": "oklch(0.8 0.12 150 / 0.5)",
    },
  },
];

function draftOf(preset: ThemePresetId, text: string, tokens: Readonly<Record<string, string>>): ThemeDraft {
  const tokenFile = Object.entries(tokens).reduce((css, [name, value]) => setDeclaration(css, name, value), "");
  return {
    meta: { name: "Parity", scheme: "dark", startedFrom: preset, follows: [] },
    files: { "app-icon.css": text, [TOKEN_FILE]: tokenFile },
  };
}

const cases = CASES.map((entry) => {
  const tokens = entry.tokens ?? {};
  return {
    ...entry,
    tokens,
    size: SIZE,
    svg: appIconSvg(iconConfigOf(draftOf(entry.preset, entry.text, tokens)), entry.purpose, SIZE),
  };
});
writeFileSync(OUTPUT, `${JSON.stringify({ cases }, null, 2)}\n`);
process.stdout.write(`wrote ${cases.length} app icon parity cases to ${OUTPUT}\n`);
