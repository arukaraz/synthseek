"use client";

import { Button } from "@components/ui/Button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@components/ui/Dialog";
import { SongSearchPanel } from "@features/drop-import/components/ReviewStep/SongSearchPanel";
import { detailsHint, sectionHeader } from "@features/drop-import/styles";
import { chip } from "@features/unidentified-files/styles";
import { useLocalTrackCandidates } from "@hooks/api";
import { useDebounce } from "@hooks/ui/useDebounce";
import { useTranslation } from "react-i18next";

import { flowBody, flowFooter } from "../LibraryFileFlow/styles";
import { OwnSongRow } from "./OwnSongRow";
import type { FindStepProps } from "./types";

export function FindStep({ item, query, onQueryChange, onPick, onClose }: FindStepProps) {
  const { t } = useTranslation("library");
  const debounced = useDebounce(query.trim());
  const search = useLocalTrackCandidates(item.id, debounced);

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t("localTrack.find.title")}</DialogTitle>
        <DialogDescription>{t("localTrack.find.description")}</DialogDescription>
      </DialogHeader>

      <div className={flowBody()}>
        <div className={sectionHeader()}>{t("localTrack.find.yourSong")}</div>
        <OwnSongRow item={item} />
        <SongSearchPanel
          query={query}
          onQueryChange={onQueryChange}
          search={{
            isLoading: search.isLoading,
            isError: search.isError,
            fromLink: search.data?.fromLink ?? false,
            candidates: search.data?.candidates ?? [],
          }}
          fileSeconds={Math.round(item.duration_ms / 1000)}
          busy={false}
          onPick={onPick}
          extraChipOf={(candidate) =>
            candidate.inLibrary ? (
              <span className={chip({ tone: "neutral" })}>{t("localTrack.find.inLibrary")}</span>
            ) : null
          }
        />
        <p className={detailsHint()}>{t("localTrack.find.noneHint")}</p>
      </div>

      <DialogFooter className={flowFooter()}>
        <Button variant="ghost" onClick={onClose}>
          {t("dropImport.find.close")}
        </Button>
      </DialogFooter>
    </>
  );
}
