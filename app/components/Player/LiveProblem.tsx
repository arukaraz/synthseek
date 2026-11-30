"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PLAYBACK_PROBLEM_ID } from "./constants";
import { liveRetry, playbackProblem } from "./styles";
import type { LiveProblemProps } from "./types";

export function LiveProblem({ live, onRetry, visible }: LiveProblemProps) {
  const { t } = useTranslation("player");

  return (
    <p id={PLAYBACK_PROBLEM_ID} hidden={!visible} className={playbackProblem({ visible })} data-playback-problem>
      {visible ? <TriangleAlert className="size-4 shrink-0" aria-hidden /> : null}
      {t("live.problem", { name: live.station.name })}
      {visible ? (
        <button type="button" className={liveRetry()} onClick={onRetry}>
          {t("live.tryAgain")}
        </button>
      ) : null}
    </p>
  );
}
