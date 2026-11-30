"use client";

import { useTranslation } from "react-i18next";

import { stageChip, stageChips } from "./styles";
import type { StageChipsProps } from "./types";

export function StageChips({ view, align = "start" }: StageChipsProps) {
  const { t } = useTranslation("player");

  if (view.live !== null) {
    return (
      <div className={stageChips({ align })}>
        {view.live.formatLabel === null ? null : (
          <span className={stageChip({ tone: "muted" })}>{view.live.formatLabel}</span>
        )}
        <span className={stageChip({ tone: "success" })}>{t("live.relay")}</span>
        <span className={stageChip({ tone: view.chain.equalizerActive ? "success" : "muted" })}>
          {t("stage.equalizerChip", { value: view.chain.equalizerLabel })}
        </span>
      </div>
    );
  }

  return (
    <div className={stageChips({ align })}>
      <span
        className={stageChip({
          tone: view.chain.transcoding ? "warning" : view.track.lossless ? "lossless" : "muted",
        })}
      >
        {view.chain.fileLabel}
      </span>
      <span className={stageChip({ tone: view.chain.transcoding ? "warning" : "success" })}>
        {t("stage.serverChip", { value: view.chain.serverLabel })}
      </span>
      <span className={stageChip({ tone: view.chain.equalizerActive ? "success" : "muted" })}>
        {t("stage.equalizerChip", { value: view.chain.equalizerLabel })}
      </span>
    </div>
  );
}
