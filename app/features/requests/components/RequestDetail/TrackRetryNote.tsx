"use client";

import { useRetryPolicy } from "@hooks/api/queries/useRetryPolicy";
import { formatMonthDay, formatTimeUntil } from "@utils/formatters";
import { useTranslation } from "react-i18next";

import { retryNoteOf } from "./helpers";
import { retryNote } from "./styles";
import type { TrackRetryNoteProps } from "./types";

export function TrackRetryNote({ track }: TrackRetryNoteProps) {
  const { t } = useTranslation("requests");
  const budget = useRetryPolicy().data;
  if (budget === undefined) return null;
  const note = retryNoteOf(track, budget);
  if (note === null) return null;

  return (
    <div className={retryNote()} data-cy="track-retry-note">
      {note.kind === "waiting" ? <p>{t("retryNote.waiting")}</p> : null}
      {note.kind === "next" ? (
        <p>
          {t(note.orAfterUpdate ? "retryNote.nextOrUpdate" : "retryNote.next", {
            time: formatTimeUntil(note.at, "long"),
            day: formatMonthDay(note.at),
          })}{" "}
          {t("retryNote.used", { used: note.used, max: note.max })}
        </p>
      ) : null}
      {note.kind === "due" ? (
        <p>
          {t("retryNote.due")} {t("retryNote.used", { used: note.used, max: note.max })}
        </p>
      ) : null}
      {note.kind === "stopped" ? <p>{t("retryNote.stopped", { max: note.max })}</p> : null}
      {note.kind === "notWatched" ? <p>{t("retryNote.notWatched")}</p> : null}
    </div>
  );
}
