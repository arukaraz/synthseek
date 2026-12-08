"use client";

import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";

import { pickerPanel, pickerResultList, pickerStatus } from "@components/CatalogTrackPicker/styles";
import { Button } from "@components/ui/Button";
import { Spinner } from "@components/ui/Spinner";

import { pickerHint } from "../../styles";
import { SONG_QUERY_MAX_LENGTH } from "./constants";
import { FitChip } from "./FitChip";
import { SongLine } from "./SongLine";
import { finderBusy, finderHead, lineSearch, lineSearchInput } from "./styles";
import type { SongCandidate, SongSearchPanelProps } from "./types";

export function SongSearchPanel<C extends SongCandidate>({
  query,
  onQueryChange,
  search,
  fileSeconds,
  busy,
  onPick,
  extraChipOf,
  trailing,
}: SongSearchPanelProps<C>) {
  const { t } = useTranslation("library");

  return (
    <div className={pickerPanel()}>
      <div className={finderHead()}>
        <label className={lineSearch()}>
          <Search className="size-4 shrink-0" aria-hidden />
          <input
            className={lineSearchInput()}
            type="search"
            value={query}
            maxLength={SONG_QUERY_MAX_LENGTH}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={t("dropImport.find.placeholder")}
            aria-label={t("dropImport.find.label")}
          />
        </label>
        {trailing}
      </div>

      {search.isLoading ? (
        <div className={finderBusy()}>
          <Spinner size="sm" />
        </div>
      ) : search.isError ? (
        <span className={pickerStatus()}>{t("dropImport.find.error")}</span>
      ) : search.candidates.length === 0 ? (
        <span className={pickerStatus()}>{t("dropImport.find.empty")}</span>
      ) : (
        <>
          {search.fromLink ? <p className={pickerHint()}>{t("dropImport.find.fromLink")}</p> : null}
          <ul className={pickerResultList()}>
            {search.candidates.map((candidate, index) => {
              const extra = extraChipOf?.(candidate) ?? null;
              return (
                <SongLine
                  key={candidate.trackId}
                  trackId={candidate.trackId}
                  title={candidate.title}
                  artist={candidate.artist}
                  album={candidate.albumName}
                  image={candidate.image}
                  durationSeconds={candidate.durationSeconds}
                  hasPreview={candidate.hasPreview}
                  fileSeconds={fileSeconds}
                  slot={index}
                  chips={
                    candidate.fit === null && extra === null ? undefined : (
                      <>
                        <FitChip fit={candidate.fit} />
                        {extra}
                      </>
                    )
                  }
                  action={
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => onPick(candidate)}>
                      {t("dropImport.find.pick")}
                    </Button>
                  }
                />
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
