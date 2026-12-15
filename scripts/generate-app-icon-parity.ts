import { writeFileSync } from "node:fs";
import path from "node:path";

import { iconConfigOf } from "../app/theme/app-icon/draft";
import { appIconSvg } from "../app/theme/app-icon/svg";
import type { AppIconPurpose } from "../app/theme/app-icon/types";
import type { ThemePresetId } from "../app/theme/contract";
import type { ThemeDraft } from "../app/theme/custom/types";

const OUTPUT = path.resolve(import.meta.dirname, "../app/theme/app-icon/parity.json");
const SIZE = 192;

const CASES: readonly { id: string; preset: ThemePresetId; text: string; purpose: AppIconPurpose }[] = [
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
];

function draftOf(preset: ThemePresetId, text: string): ThemeDraft {
  return {
    meta: { name: "Parity", scheme: "dark", startedFrom: preset, follows: [] },
    files: { "app-icon.css": text },
  };
}

const cases = CASES.map((entry) => ({
  ...entry,
  size: SIZE,
  svg: appIconSvg(iconConfigOf(draftOf(entry.preset, entry.text)), entry.purpose, SIZE),
}));
writeFileSync(OUTPUT, `${JSON.stringify({ cases }, null, 2)}\n`);
process.stdout.write(`wrote ${cases.length} app icon parity cases to ${OUTPUT}\n`);
