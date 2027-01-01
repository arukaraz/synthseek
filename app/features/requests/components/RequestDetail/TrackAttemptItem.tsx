"use client";

import { cn } from "@utils/cn";
import { formatConjunction, formatMonthDayTime } from "@utils/formatters";
import { REQUEST_STATUS_CONFIG } from "@utils/statusConfig";
import { useTranslation } from "react-i18next";

import { asSentence, attemptBudgetOf, attemptHeadOf, attemptStatusOf, visibleAttemptSteps } from "./helpers";
import { attemptBody, attemptDot, attemptHeadText, attemptItem, attemptMeta, attemptText } from "./styles";
import type { TrackAttemptItemProps } from "./types";

export function TrackAttemptItem({ attempt, policy, trackPaused }: TrackAttemptItemProps) {
  const { t } = useTranslation("requests");
  const head = attemptHeadOf(attempt, trackPaused);
  const config = REQUEST_STATUS_CONFIG[attemptStatusOf(head)];
  const Icon =
    head.kind === "failed" && head.reason ? (config.reasons?.[head.reason].icon ?? config.icon) : config.icon;
  const steps = visibleAttemptSteps(attempt.steps);
  const sourceName = (source: string | null) =>
    source === null ? t("attempts.source.unknown") : t(`attempts.source.${source}`, t("attempts.source.unknown"));
  const names = [...new Set(steps.map((step) => sourceName(step.source)))];
  const budget = attemptBudgetOf(attempt, policy);

  const title =
    head.kind === "failed"
      ? t(`attempts.head.${head.reason ?? "unknown"}`, { source: sourceName(head.source) })
      : t(`attempts.head.${head.kind}`);
  const lead =
    names.length > 1
      ? t("attempts.lookedOn", { sources: formatConjunction(names) })
      : names.length === 1
        ? t("attempts.tried", { source: names[0] })
        : null;
  const body =
    steps.length > 0
      ? asSentence(steps.map((step) => t(`attempts.step.${step.outcome}`, { source: sourceName(step.source) })))
      : null;
  const meta = [
    formatMonthDayTime(new Date(attempt.startedAt)),
    t(`attempts.trigger.${attempt.trigger}`),
    budget?.kind === "counted" ? t("attempts.retryOf", { number: budget.number, max: budget.max }) : null,
    budget?.kind === "free" ? t("attempts.free") : null,
  ].filter((part): part is string => part !== null);

  return (
    <li className={attemptItem()} data-cy="track-attempt">
      <span className={attemptDot()}>
        <Icon aria-hidden className={config.color} />
      </span>
      <div className={attemptBody()}>
        <p className={cn(attemptHeadText(), config.color)}>{title}</p>
        {lead !== null && body !== null ? (
          <p className={attemptText()}>
            {lead} {body}
          </p>
        ) : null}
        <p className={attemptMeta()}>{meta.join(" · ")}</p>
      </div>
    </li>
  );
}
