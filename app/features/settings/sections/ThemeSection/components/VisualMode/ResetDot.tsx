"use client";

import { useTranslation } from "react-i18next";

import { ResetControl } from "./ResetControl";
import type { ResetDotProps } from "./types";

export function ResetDot({ token, label, baseLabel, presetName, changed, unsaved, onReset }: ResetDotProps) {
  const { t } = useTranslation("themeEditor");
  const following = token.follows !== undefined;
  const resetTitle = following
    ? t("visual.followAgain", { base: baseLabel ?? token.follows })
    : t("visual.backToPreset", { preset: presetName });

  return (
    <ResetControl
      name={token.name}
      label={following ? resetTitle : t("visual.reset", { token: label })}
      resetTitle={resetTitle}
      changed={changed}
      unsaved={unsaved}
      onReset={onReset}
    />
  );
}
