"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { useDropImportSongCandidates } from "@hooks/api";
import { useDebounce } from "@hooks/ui/useDebounce";

import { defaultSongQuery, secondsOf } from "./helpers";
import { SongSearchPanel } from "./SongSearchPanel";
import type { SongFinderProps } from "./types";

export function SongFinder({ file, desk, closable }: SongFinderProps) {
  const { t } = useTranslation("library");
  const [query, setQuery] = useState(() => defaultSongQuery(file));
  const debounced = useDebounce(query.trim());
  const search = useDropImportSongCandidates(file.id, debounced, true);

  return (
    <SongSearchPanel
      query={query}
      onQueryChange={setQuery}
      search={{
        isLoading: search.isLoading,
        isError: search.isError,
        fromLink: search.data?.fromLink ?? false,
        candidates: search.data?.candidates ?? [],
      }}
      fileSeconds={secondsOf(file.duration_ms)}
      busy={desk.busy}
      onPick={(candidate) => desk.pick(file, candidate)}
      trailing={
        closable ? (
          <Button variant="ghost" size="sm" onClick={() => desk.setFindingId(null)}>
            {t("dropImport.find.close")}
          </Button>
        ) : null
      }
    />
  );
}
