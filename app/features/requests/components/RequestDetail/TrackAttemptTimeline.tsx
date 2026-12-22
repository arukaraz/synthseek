"use client";

import { RequestStatus } from "@api/__generated__/types";
import { useRetryPolicy } from "@hooks/api/queries/useRetryPolicy";
import { useTrackAttempts } from "@hooks/api/queries/useTrackAttempts";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ATTEMPTS_SHOWN_FIRST } from "./consts";
import { attemptFutureOf } from "./helpers";
import { attemptList, attemptMore, detailBox, detailBoxTitle, detailEmpty } from "./styles";
import { TrackAttemptFuture } from "./TrackAttemptFuture";
import { TrackAttemptItem } from "./TrackAttemptItem";
import type { TrackAttemptTimelineProps } from "./types";

export function TrackAttemptTimeline({ track }: TrackAttemptTimelineProps) {
  const { t } = useTranslation("requests");
  const attempts = useTrackAttempts(track.id);
  const budget = useRetryPolicy().data;
  const [expanded, setExpanded] = useState(false);

  if (budget === undefined || attempts.isPending) return null;

  if (attempts.isError) {
    return (
      <section className={detailBox()} aria-label={t("attempts.title")}>
        <h3 className={detailBoxTitle()}>{t("attempts.title")}</h3>
        <p className={detailEmpty()}>{t("attempts.loadFailed")}</p>
      </section>
    );
  }

  const list = attempts.data;
  const future = attemptFutureOf(track, budget, list[0]);
  if (list.length === 0 && future === null) return null;

  const shown = expanded ? list : list.slice(0, ATTEMPTS_SHOWN_FIRST);
  const hidden = list.length - ATTEMPTS_SHOWN_FIRST;

  return (
    <section className={detailBox()} aria-label={t("attempts.title")} data-cy="track-attempts">
      <h3 className={detailBoxTitle()}>{t("attempts.title")}</h3>
      <ol className={attemptList()}>
        {future !== null ? <TrackAttemptFuture future={future} /> : null}
        {shown.map((attempt) => (
          <TrackAttemptItem
            key={attempt.id}
            attempt={attempt}
            maxAttempts={budget.maxAttempts}
            trackPaused={track.status === RequestStatus.enum.paused}
          />
        ))}
      </ol>
      {hidden > 0 ? (
        <button type="button" className={attemptMore()} onClick={() => setExpanded((open) => !open)}>
          {expanded ? t("attempts.showFewer") : t("attempts.showEarlier", { count: hidden })}
        </button>
      ) : null}
    </section>
  );
}
