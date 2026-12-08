"use client";

import { ArrowLeft, CircleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";

import { playlistLibraryTarget } from "@features/content-detail";
import { useContentRequestFlow } from "@features/search/components/ContentRequestFlow";
import { Button } from "@components/ui/Button";
import { ModalActionBar } from "@components/ui/ModalActionBar";
import type { ModalAction } from "@components/ui/ModalActionBar";
import { useEditablePlaylists } from "@hooks/api/queries/library/useEditablePlaylists";
import { formatDate } from "@utils/formatters";

import {
  heldTrackIds,
  keptAsTheyAreCount,
  mosaicCovers,
  nothingAdded,
  playlistTrackIds,
  sharedAlbum,
} from "../helpers";
import {
  doneHeader,
  doneHeading,
  doneTitle,
  modalBody,
  noticeBody,
  noticeBox,
  noticeDetail,
  noticeIcon,
  noticeTitle,
  waitingChip,
} from "../styles";
import type { DoneStepProps } from "../types";
import { CoverMosaic } from "./CoverMosaic";
import { PlacedNotice } from "./PlacedNotice";
import { PlaylistPicker } from "./PlaylistPicker";

export function DoneStep({ batch, handoff, onBack, onClose, onRestart }: DoneStepProps) {
  const { t } = useTranslation("library");
  const { openForTarget } = useContentRequestFlow();
  const failed = nothingAdded(batch);
  const kept = keptAsTheyAreCount(batch.files);
  const name =
    handoff.newName ??
    sharedAlbum(batch.files) ??
    t("dropImport.playlist.defaultName", { date: formatDate(new Date(batch.created_at)) });
  const trackIds = playlistTrackIds(batch.files, handoff.includeHeld);
  const remaining = handoff.remainingOf(trackIds);
  const playlists = useEditablePlaylists(!failed);
  const showPicker = !failed && remaining.length > 0;

  const openPlaylist = () => {
    if (handoff.placed === null) return;
    const { id, name } = handoff.placed;
    onClose();
    openForTarget(playlistLibraryTarget({ id, name, cover: null }));
  };

  const primaryLabel =
    handoff.target === null
      ? t("dropImport.playlist.add")
      : handoff.target.kind === "new"
        ? t("dropImport.playlist.create")
        : t("dropImport.playlist.addTo", { name: handoff.target.name });

  const done: ModalAction = { label: t("dropImport.done.done"), onClick: onClose };
  const footer = failed
    ? { cancel: { label: t("dropImport.done.tryOther"), onClick: onRestart }, save: done }
    : showPicker
      ? {
          cancel: done,
          save: {
            label: primaryLabel,
            onClick: () => handoff.submit(trackIds, name),
            disabled: !handoff.canSubmit(name) || handoff.isPending,
          },
        }
      : { save: done };

  return (
    <>
      <div className={modalBody()}>
        {failed ? (
          <div role="alert" className={noticeBox({ tone: "danger" })}>
            <CircleAlert className={noticeIcon({ tone: "danger" })} aria-hidden="true" />
            <div className={noticeBody()}>
              <span className={noticeTitle()}>{t("dropImport.done.failedTitle")}</span>
              <span className={noticeDetail()}>{t("dropImport.done.failedBody")}</span>
            </div>
          </div>
        ) : (
          <>
            <div className={doneHeader()}>
              <CoverMosaic covers={mosaicCovers(batch.files)} />
              <div className={doneHeading()}>
                <span className={doneTitle()}>
                  {batch.imported_files === 0 && batch.already_in_library_files > 0
                    ? t("dropImport.done.allHeld", { count: batch.already_in_library_files })
                    : t("dropImport.done.title", { count: batch.imported_files })}
                </span>
                {batch.imported_files > 0 ? (
                  <span className={noticeDetail()}>
                    {kept === 0
                      ? t("dropImport.done.matched", { count: batch.imported_files })
                      : t("dropImport.done.matchedAndKept", {
                          matched: batch.imported_files - kept,
                          count: kept,
                        })}
                  </span>
                ) : null}
              </div>
            </div>

            {batch.pending_files > 0 ? (
              <button type="button" className={waitingChip()} onClick={onBack}>
                {t("dropImport.done.stillNeeds", { count: batch.pending_files })}
              </button>
            ) : null}

            {handoff.placed ? <PlacedNotice placed={handoff.placed} onOpen={openPlaylist} /> : null}

            {showPicker ? (
              <PlaylistPicker
                playlists={playlists.items}
                target={handoff.target}
                onTargetChange={handoff.setTarget}
                newName={name}
                onNewNameChange={handoff.setNewName}
                heldCount={heldTrackIds(batch.files).length}
                includeHeld={handoff.includeHeld}
                onIncludeHeldChange={handoff.setIncludeHeld}
              />
            ) : null}
          </>
        )}
      </div>
      <ModalActionBar
        start={
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft aria-hidden />
            {t("dropImport.done.back")}
          </Button>
        }
        {...footer}
      />
    </>
  );
}
