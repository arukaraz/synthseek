"use client";

import { OmniOptionRow } from "@components/TopHeader/components/OmniOptionRow";
import { useLibraryTracks } from "@hooks/api/queries/library/useLibraryTracks";
import { useQuickSearch } from "@hooks/api/queries/useQuickSearch";
import { stepIndex } from "@utils/list-navigation";
import { Search } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { MANUAL_SEARCH_LIMIT, MANUAL_SEARCH_TYPES } from "./constants";
import { searchCandidates } from "./helpers";
import { searchBox, searchIcon, searchInput, searchList, searchNote, searchPanel, searchRoot } from "./styles";
import type { ManualSearchProps } from "./types";

export function ManualSearch({ listedRequestIds, listedExternalIds, onAdd }: ManualSearchProps) {
  const { t } = useTranslation("contentDetail");
  const { t: tComponents } = useTranslation("components");
  const listId = useId();
  const [draft, setDraft] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const typed = draft.trim().length > 0;
  const { query, data } = useQuickSearch(draft, MANUAL_SEARCH_TYPES, typed, MANUAL_SEARCH_LIMIT);
  const owned = useLibraryTracks({ q: query }, typed && query.length > 0);

  const candidates = useMemo(
    () =>
      searchCandidates(data?.results.tracks?.items ?? [], owned.items ?? [], {
        requestIds: listedRequestIds,
        externalIds: listedExternalIds,
      }),
    [data, owned.items, listedRequestIds, listedExternalIds]
  );
  const open = typed && query.length > 0 && data !== undefined;
  const noMatches = tComponents("header.omni.noMatches", { query });

  const choose = (index: number) => {
    const candidate = candidates[index];
    if (!candidate) return;
    onAdd(candidate);
    setDraft("");
    setHighlighted(0);
  };

  return (
    <div className={searchRoot()}>
      <div className={searchBox()}>
        <Search className={searchIcon()} aria-hidden />
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && candidates[highlighted] ? `${listId}-${highlighted}` : undefined}
          aria-autocomplete="list"
          aria-label={t("workshop.search.placeholder")}
          placeholder={t("workshop.search.placeholder")}
          className={searchInput()}
          value={draft}
          data-escape-reverts={draft ? "" : undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            setHighlighted(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setHighlighted((current) => stepIndex(current, event.key === "ArrowDown" ? 1 : -1, candidates.length));
            } else if (event.key === "Enter") {
              event.preventDefault();
              choose(highlighted);
            } else if (event.key === "Escape") {
              setDraft("");
            }
          }}
        />
      </div>
      {open ? (
        <div className={searchPanel()}>
          <p className={searchNote()}>{t("workshop.search.results")}</p>
          <div role="listbox" id={listId} aria-label={t("workshop.search.results")}>
            <ul role="group" aria-label={t("workshop.search.results")} className={searchList()}>
              {candidates.map((candidate, index) => (
                <OmniOptionRow
                  key={candidate.track.externalId}
                  id={`${listId}-${index}`}
                  option={{
                    kind: "result",
                    key: candidate.track.externalId,
                    title: candidate.item.title,
                    image: candidate.item.album.images[0]?.url,
                    type: candidate.item.type,
                    item: candidate.item,
                    subtitle: t(candidate.track.requestId ? "workshop.search.inLibrary" : "workshop.search.request", {
                      artist: candidate.track.artist,
                    }),
                  }}
                  highlighted={index === highlighted}
                  onSelect={() => choose(index)}
                  onHover={() => setHighlighted(index)}
                />
              ))}
            </ul>
          </div>
          {candidates.length === 0 ? (
            <p className={searchNote()} role="status">
              {noMatches}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
