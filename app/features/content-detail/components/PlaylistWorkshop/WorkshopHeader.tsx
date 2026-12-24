"use client";

import { DeletePlaylistDialog } from "@components/DeletePlaylistDialog";
import { Button } from "@components/ui/Button";
import { DeleteButton } from "@components/ui/DeleteButton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@components/ui/Tooltip";
import { artworkImage } from "@utils/artworkProxy";
import { Check, LogOut } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { detailInitials } from "../../helpers";
import { HeroPlaySplit } from "../DetailHero";
import {
  actionButton,
  workshopBadge,
  workshopCover,
  workshopCoverImage,
  workshopCoverInitials,
  workshopDeleteButton,
  workshopDivider,
  workshopHead,
  workshopIconButton,
  workshopIdentity,
  workshopMeta,
  workshopName,
  workshopTitles,
  workshopTools,
} from "./styles";
import type { WorkshopHeaderProps } from "./types";

export function WorkshopHeader({
  name,
  cover,
  trackCount,
  minutes,
  inLibrary,
  playback,
  action,
  removal,
  onExit,
}: WorkshopHeaderProps) {
  const { t } = useTranslation("contentDetail");
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <header className={workshopHead()}>
      <div className={workshopIdentity()}>
        <span className={workshopCover()}>
          {cover ? (
            <Image {...artworkImage(cover)} alt="" fill sizes="56px" className={workshopCoverImage()} />
          ) : (
            <span aria-hidden className={workshopCoverInitials()}>
              {detailInitials(name)}
            </span>
          )}
        </span>
        <div className={workshopTitles()}>
          <span className={workshopBadge()}>{t("workshop.badge")}</span>
          <h2 className={workshopName()}>{name}</h2>
          <p className={workshopMeta()}>
            <span>{t("playlistTrackCount", { count: trackCount })}</span>
            <span>{t("workshop.minutes", { count: minutes })}</span>
            <span>{t("workshop.inLibrary", { count: inLibrary })}</span>
          </p>
        </div>
      </div>

      <div className={workshopTools()}>
        {action ? (
          <Button
            type="button"
            size="sm"
            className={actionButton()}
            disabled={action.disabled || action.pending}
            onClick={action.onClick}
          >
            <Check className="size-4" aria-hidden />
            {action.label}
          </Button>
        ) : null}
        <TooltipProvider delayDuration={150}>
          {removal ? (
            <DeleteButton
              iconOnly
              shape="ghost"
              size="lg"
              className={workshopDeleteButton()}
              label={t("workshop.details.delete")}
              title={t("workshop.details.delete")}
              onClick={() => setDeleteOpen(true)}
            />
          ) : null}
          {playback && trackCount > 0 ? <HeroPlaySplit name={name} {...playback} /> : null}
          {action || removal || (playback && trackCount > 0) ? (
            <span aria-hidden className={workshopDivider()} />
          ) : null}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className={workshopIconButton()}
                onClick={onExit}
                aria-label={t("workshop.exit")}
                data-cy="workshop-exit"
              >
                <LogOut className="size-4.5" aria-hidden />
              </button>
            </TooltipTrigger>
            <TooltipContent>{t("workshop.exit")}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      {removal ? (
        <DeletePlaylistDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          playlistId={removal.playlistId}
          onDeleted={removal.onDeleted}
        />
      ) : null}
    </header>
  );
}
