"use client";

import { useSaveVersionAsManual } from "@hooks/api/mutations/playlists/useSmartPlaylistActions";
import { Bookmark } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PreviewRow } from "./PreviewRow";
import {
  emptyNote,
  notice,
  previewHead,
  previewNotice,
  previewRoot,
  previewSub,
  previewTitle,
  previewTool,
  workshopLoading,
  workshopScroll,
} from "./styles";
import type { PreviewShellProps } from "./types";

export function PreviewShell({ subtitle, playlistId, version, bar, tracks, loading, onBan }: PreviewShellProps) {
  const { t } = useTranslation("contentDetail");
  const save = useSaveVersionAsManual();
  const saved = save.data && save.variables?.version === version ? save.data : null;

  return (
    <section className={previewRoot()} aria-label={t("workshop.preview.title")}>
      <div className={previewHead()}>
        <div>
          <h3 className={previewTitle()}>{t("workshop.preview.title")}</h3>
          <span className={previewSub()}>{subtitle}</span>
        </div>
        {playlistId === null ? null : (
          <button
            type="button"
            className={previewTool()}
            disabled={save.isPending}
            onClick={() => save.mutate({ playlistId, version })}
            aria-label={t("workshop.preview.saveManual")}
            title={t("workshop.preview.saveManual")}
          >
            <Bookmark className="size-4" aria-hidden />
          </button>
        )}
      </div>
      {bar}
      {saved ? (
        <div className={previewNotice()}>
          <p className={notice()} role="status">
            {t("workshop.preview.saved", { name: saved.name, count: tracks.length })}
          </p>
        </div>
      ) : null}
      <div className={workshopScroll()}>
        {loading ? (
          <div className={workshopLoading()} />
        ) : tracks.length === 0 ? (
          <p className={emptyNote()}>{t("workshop.preview.empty")}</p>
        ) : (
          <ul>
            {tracks.map((track, position) => (
              <PreviewRow key={track.externalId} track={track} position={position} onBan={onBan} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
