"use client";

import { formatMonthDay, formatTimeUntil } from "@utils/formatters";
import { Clock, EyeOff } from "lucide-react";
import { useTranslation } from "react-i18next";

import { attemptBody, attemptDot, attemptFutureHead, attemptFutureText, attemptItem } from "./styles";
import type { TrackAttemptFutureProps } from "./types";

export function TrackAttemptFuture({ future }: TrackAttemptFutureProps) {
  const { t } = useTranslation("requests");

  const title =
    future.kind === "waiting"
      ? t("attempts.future.waiting", {
          source:
            future.source === null
              ? t("attempts.source.unknown")
              : t(`attempts.source.${future.source}`, t("attempts.source.unknown")),
        })
      : future.kind === "next"
        ? t("attempts.future.next", { time: formatTimeUntil(future.at, "long"), day: formatMonthDay(future.at) })
        : future.kind === "due"
          ? t("attempts.future.due")
          : t("attempts.future.stopped", { max: future.max });
  const text =
    future.kind === "waiting"
      ? t("attempts.future.waitingText")
      : future.kind === "stopped"
        ? t("attempts.future.stoppedText")
        : t("attempts.future.left", { count: future.left });

  return (
    <li className={attemptItem()} data-cy="track-attempt-future">
      <span className={attemptDot({ future: true })}>
        {future.kind === "stopped" ? <EyeOff aria-hidden /> : <Clock aria-hidden />}
      </span>
      <div className={attemptBody()}>
        <p className={attemptFutureHead()}>{title}</p>
        <p className={attemptFutureText()}>{text}</p>
      </div>
    </li>
  );
}
