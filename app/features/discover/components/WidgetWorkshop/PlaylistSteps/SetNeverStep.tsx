"use client";

import { useTranslation } from "react-i18next";

import { EMPTY_NEVER } from "../../NeverInclude/constants";
import { NeverControls } from "../../NeverInclude/NeverControls";
import { StepRow } from "../StepRow";
import type { SetNeverStepProps } from "./types";

export function SetNeverStep({ set, grammar, excludeSource, onChange }: SetNeverStepProps) {
  const { t } = useTranslation("widgets");

  return (
    <StepRow label={t("set.never")} flush>
      <NeverControls
        never={set.never ?? EMPTY_NEVER}
        limits={grammar.limits}
        excludeSource={excludeSource}
        onChange={(never) => onChange((current) => ({ ...current, never }))}
      />
    </StepRow>
  );
}
