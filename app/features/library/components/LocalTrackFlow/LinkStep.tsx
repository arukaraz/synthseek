"use client";

import { Button } from "@components/ui/Button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@components/ui/Dialog";
import { Notice } from "@components/ui/Notice";
import { FitChip } from "@features/drop-import/components/ReviewStep/FitChip";
import { SongLine } from "@features/drop-import/components/ReviewStep/SongLine";
import { detailsHint, sectionHeader } from "@features/drop-import/styles";
import { useLinkLocalTrack } from "@hooks/api";
import { ArrowLeft, Save } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { flowBody, flowFooter } from "../LibraryFileFlow/styles";
import { FactTable } from "./FactTable";
import { isLengthMismatch } from "./helpers";
import { songList } from "./styles";
import type { SettledStepProps } from "./types";

export function LinkStep({ item, preview, onBack, onDone }: SettledStepProps) {
  const { t } = useTranslation("library");
  const link = useLinkLocalTrack();
  const { song } = preview;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t("localTrack.find.title")}</DialogTitle>
        <DialogDescription>{t("localTrack.link.description")}</DialogDescription>
      </DialogHeader>

      <div className={flowBody()}>
        <div className={sectionHeader()}>{t("localTrack.link.becomes")}</div>
        <ul className={songList()}>
          <SongLine
            trackId={song.trackId}
            title={song.title}
            artist={song.artist}
            album={song.albumName}
            image={song.image}
            durationSeconds={song.durationSeconds}
            hasPreview={song.hasPreview}
            fileSeconds={null}
            chips={song.fit === null ? undefined : <FitChip fit={song.fit} />}
          />
        </ul>
        {isLengthMismatch(song.fit) && (
          <Notice variant="warning" title={t("localTrack.link.lengthTitle")}>
            {t("localTrack.link.lengthBody")}
          </Notice>
        )}
        <FactTable caption={item.title} now={preview.now} after={preview.after} />
        <p className={detailsHint()}>{t("localTrack.link.keepsHint")}</p>
      </div>

      <DialogFooter className={flowFooter()}>
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft aria-hidden />
          {t("localTrack.find.back")}
        </Button>
        <Button
          disabled={link.isPending}
          aria-busy={link.isPending}
          onClick={() =>
            link.mutate(
              { trackId: item.id, externalId: song.trackId },
              {
                onSuccess: () => {
                  toast.success(t("localTrack.link.matched", { title: song.title }));
                  onDone();
                },
              }
            )
          }
        >
          <Save aria-hidden />
          {t("localTrack.link.save")}
        </Button>
      </DialogFooter>
    </>
  );
}
