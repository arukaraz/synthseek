import type { PlayerSettingsView } from "@components/Player";
import type { TFunction } from "i18next";

import type { PlayerSessionState } from "./types";

export function equalizerLabelOf(
  session: PlayerSessionState,
  settings: PlayerSettingsView,
  t: TFunction<"player">
): string {
  const preset = settings.equalizer.preset;
  const headroomDb = settings.equalizer.headroomDb;
  const presetName =
    preset === null
      ? t("equalizer.custom")
      : preset.kind === "builtIn"
        ? t(`equalizer.presets.${preset.id}`)
        : preset.name;
  if (!session.equalizer.enabled) return t("chain.equalizerOff");
  return headroomDb < 0
    ? t("chain.equalizerHeadroom", { preset: presetName, headroom: headroomDb.toFixed(1) })
    : presetName;
}
