"use client";

import { useSaveVersionAsManual } from "@hooks/api/mutations/playlists/useSmartPlaylistActions";
import { usePlaylistVersions } from "@hooks/api/queries/playlists/useVersions";
import { formatShortDate } from "@utils/formatters";
import { Bookmark, Eye } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  field,
  fieldLabel,
  notice,
  previewTool,
  versionCurrent,
  versionDot,
  versionLabel,
  versionMain,
  versionName,
  versionNote,
  versionPlaying,
  versionRow,
  versionsHead,
  versionsKept,
  versionsList,
  versionText,
  versionWhen,
} from "./styles";
import type { VersionsListProps } from "./types";

export function VersionsList({ playlistId, name, keep, trackCount, previewing, kept, onPreview }: VersionsListProps) {
  const { t } = useTranslation("contentDetail");
  const query = usePlaylistVersions(playlistId, true);
  const save = useSaveVersionAsManual();
  const versions = query.data?.versions ?? [];
  const current = versions.find((version) => version.current);
  const older = versions.filter((version) => !version.current && version.version !== kept);
  const savedVersion = save.variables?.version;

  return (
    <section className={field()}>
      <div className={versionsHead()}>
        <h3 className={fieldLabel()}>{t("workshop.versions.title")}</h3>
        <span className={versionsKept()}>{t("workshop.versions.kept", { count: older.length, keep })}</span>
      </div>
      {kept === null ? null : (
        <p className={notice()} role="status">
          {t("workshop.versions.restored", { version: kept, name })}
        </p>
      )}
      {save.data && savedVersion !== null && savedVersion !== undefined ? (
        <p className={notice()} role="status">
          {t("workshop.versions.saved", {
            name: save.data.name,
            version: savedVersion,
            count: older.find((version) => version.version === savedVersion)?.tracks ?? 0,
          })}
        </p>
      ) : null}
      {older.length === 0 ? (
        <p className={versionNote()}>{t("workshop.versions.none")}</p>
      ) : (
        <ol className={versionsList()}>
          <li className={versionCurrent()}>
            <span aria-hidden className={versionDot({ state: "current" })} />
            <span className={versionText()}>
              <span className={versionName()}>
                {kept === null ? t("workshop.versions.current") : t("workshop.versions.version", { version: kept })}
                <span className={versionPlaying()}>{t("workshop.versions.playing")}</span>
              </span>
              <span className={versionWhen()}>
                {current ? `${formatShortDate(new Date(current.createdAt))} · ` : ""}
                {t("playlistTrackCount", { count: trackCount })}
              </span>
            </span>
          </li>
          {older.map((version) => {
            const active = previewing === version.version;
            const saveLabel = t("workshop.versions.saveVersion", { version: version.version });
            return (
              <li key={version.version} className={versionRow({ active })}>
                <button
                  type="button"
                  className={versionMain()}
                  aria-pressed={active}
                  onClick={() => onPreview(active ? null : version.version)}
                >
                  <span aria-hidden className={versionDot({ state: active ? "previewing" : "idle" })} />
                  <span className={versionText()}>
                    <span className={versionName()}>
                      {t("workshop.versions.version", { version: version.version })}
                    </span>
                    <span className={versionWhen()}>
                      {`${formatShortDate(new Date(version.createdAt))} · `}
                      {t("playlistTrackCount", { count: version.tracks })}
                    </span>
                  </span>
                  <span className={versionLabel()}>
                    <Eye className="size-4" aria-hidden />
                    {t(active ? "workshop.versions.previewing" : "workshop.versions.preview")}
                  </span>
                </button>
                <button
                  type="button"
                  className={previewTool()}
                  disabled={save.isPending}
                  onClick={() => save.mutate({ playlistId, version: version.version })}
                  aria-label={saveLabel}
                  title={saveLabel}
                >
                  <Bookmark className="size-4" aria-hidden />
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <p className={versionNote()}>{t("workshop.versions.help", { keep })}</p>
    </section>
  );
}
