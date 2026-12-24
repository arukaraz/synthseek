"use client";

import { DeletePlaylistDialog } from "@components/DeletePlaylistDialog";
import { useSetPlaylistSync } from "@hooks/api/mutations/playlists/useSetPlaylistSync";
import { useSetPlaylistVisibility } from "@hooks/api/mutations/playlists/useSetPlaylistVisibility";
import { playlistOriginLabel } from "@utils/playlist";
import { Trash2 } from "lucide-react";
import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";

import { PLAYLIST_VISIBILITY_OPTIONS } from "../../constants";
import { PlaylistSyncToggle } from "../DetailHero";
import { ChoiceGrid } from "./ChoiceGrid";
import { NEW_PLAYLIST_TYPES } from "./constants";
import { DescriptionField } from "./DescriptionField";
import { actionList, actionRow, actionRowLabel, detailsBody, factTerm, factValue, facts } from "./styles";
import { WorkshopCover } from "./WorkshopCover";
import { WorkshopField } from "./WorkshopField";
import { WorkshopFiles } from "./WorkshopFiles";
import { WorkshopName } from "./WorkshopName";
import { WorkshopSyncRow } from "./WorkshopSyncRow";
import type { WorkshopDetailsProps } from "./types";

export function WorkshopDetails({
  playlistId,
  name,
  origin,
  visibility,
  sourceProvider,
  syncEnabled,
  canRename,
  nameDraft,
  cover,
  hasCustomCover,
  canEditTracks,
  limits,
  trackCount,
  minutes,
  inLibrary,
  settleEdits,
  onDeleted,
  description,
  descriptionMax,
  type,
  facts: smartFacts,
  versions,
}: WorkshopDetailsProps) {
  const { t } = useTranslation("contentDetail");
  const { t: tLibrary } = useTranslation("library");
  const keepInSyncLabel = tLibrary("playlists.keepInSync");
  const setVisibility = useSetPlaylistVisibility();
  const setSync = useSetPlaylistSync();
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className={detailsBody()}>
      <WorkshopCover
        playlistId={playlistId}
        name={name}
        cover={cover}
        hasCustomCover={hasCustomCover}
        maxBytes={limits.coverBytes}
        accept={limits.coverTypes}
      />

      <WorkshopName canRename={canRename} nameDraft={nameDraft} maxChars={limits.nameChars} />

      <DescriptionField
        value={description.value}
        maxChars={descriptionMax}
        onChange={description.change}
        onBlur={description.finish}
      />

      <WorkshopField label={t("workshop.details.type")}>
        <ChoiceGrid
          locked
          value={type}
          options={NEW_PLAYLIST_TYPES.map((option) => ({
            value: option,
            title: t(`workshop.details.${option}`),
            hint: t(`workshop.details.${option}Hint`),
          }))}
        />
      </WorkshopField>

      <WorkshopField label={t("workshop.details.visibility")}>
        <ChoiceGrid
          value={visibility}
          disabled={setVisibility.isPending}
          onChange={(option) => setVisibility.mutate({ playlistId, visibility: option })}
          options={PLAYLIST_VISIBILITY_OPTIONS.map((option) => ({
            value: option,
            title: t(`workshop.details.${option}`),
            hint: t(`workshop.details.${option}Hint`),
          }))}
        />
      </WorkshopField>

      <WorkshopField label={t("workshop.details.about")}>
        <dl className={facts()}>
          <dt className={factTerm()}>{t("workshop.details.origin")}</dt>
          <dd className={factValue()}>{playlistOriginLabel(origin, tLibrary, { withProvider: true })}</dd>
          <dt className={factTerm()}>{t("workshop.details.type")}</dt>
          <dd className={factValue()}>{t(`workshop.details.${type}`)}</dd>
          <dt className={factTerm()}>{t("stats.tracks")}</dt>
          <dd className={factValue()}>{trackCount}</dd>
          <dt className={factTerm()}>{t("workshop.details.inLibrary")}</dt>
          <dd className={factValue()}>{t("workshop.details.inLibraryValue", { inLibrary, total: trackCount })}</dd>
          <dt className={factTerm()}>{t("workshop.details.length")}</dt>
          <dd className={factValue()}>{t("workshop.minutes", { count: minutes })}</dd>
          {smartFacts.map((fact) => (
            <Fragment key={fact.label}>
              <dt className={factTerm()}>{fact.label}</dt>
              <dd className={factValue()}>{fact.value}</dd>
            </Fragment>
          ))}
          {sourceProvider === null ? null : (
            <>
              <dt className={factTerm()}>{keepInSyncLabel}</dt>
              <dd className={factValue()}>
                <PlaylistSyncToggle
                  syncEnabled={syncEnabled}
                  onToggle={(enabled) => setSync.mutate({ playlistId, enabled })}
                  disabled={setSync.isPending}
                />
              </dd>
            </>
          )}
        </dl>
      </WorkshopField>

      {versions}

      {trackCount > 0 ? (
        <>
          <WorkshopField label={t("workshop.details.files")}>
            <WorkshopFiles
              playlistId={playlistId}
              name={name}
              canImport={canEditTracks}
              maxChars={limits.fileChars}
              settleEdits={settleEdits}
            />
          </WorkshopField>

          <WorkshopField label={t("workshop.details.more")}>
            <div className={actionList()}>
              <WorkshopSyncRow playlistId={playlistId} excludeServer={sourceProvider} />
              <button type="button" className={actionRow({ tone: "danger" })} onClick={() => setDeleteOpen(true)}>
                <Trash2 className="size-4 shrink-0" aria-hidden />
                <span className={actionRowLabel()}>{t("workshop.details.delete")}</span>
              </button>
            </div>
          </WorkshopField>
        </>
      ) : null}

      <DeletePlaylistDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        playlistId={playlistId}
        onDeleted={onDeleted}
      />
    </div>
  );
}
