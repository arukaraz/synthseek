"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { foundEntries, importCounts, isFound, isKept, trackEntries, trackKey } from "../helpers";
import {
  boxTitle,
  countChip,
  foundHead,
  foundList,
  notFoundBox,
  reviewChips,
  reviewHeading,
  reviewTitle,
  searchInput,
  sectionHeader,
} from "../styles";
import type { ReviewPanelProps } from "../types";
import { NotFoundRow } from "./NotFoundRow";
import { TrackCoverageRow } from "./TrackCoverageRow";

export function ReviewPanel({ preview, selected, picks, onToggleTrack, onPickTrack }: ReviewPanelProps) {
  const { t } = useTranslation("library");
  const [search, setSearch] = useState("");
  const entries = trackEntries(preview, picks);
  const counts = importCounts(entries, selected);
  const kept = entries.filter(isKept);
  const missing = entries.filter((entry) => !isFound(entry) && !isKept(entry));
  const found = foundEntries(entries, search);
  const title =
    preview.collections.length === 1
      ? preview.collections[0].name
      : t("jspfImport.review.collections", { count: preview.collections.length });

  return (
    <>
      <div className={reviewHeading()}>
        <span className={reviewTitle()}>{title}</span>
        <div className={reviewChips()}>
          <span className={countChip({ tone: "download" })}>
            {t("jspfImport.review.toDownload", { count: counts.downloads })}
          </span>
          <span className={countChip({ tone: "held" })}>{t("jspfImport.review.held", { count: counts.held })}</span>
        </div>
      </div>

      {kept.length > 0 ? (
        <section aria-labelledby="jspf-kept" className={notFoundBox()}>
          <span id="jspf-kept" className={boxTitle()}>
            {t("jspfImport.review.kept", { count: kept.length })}
          </span>
          <ul className="flex flex-col gap-0.5">
            {kept.map((entry) => {
              const key = trackKey(entry.collection, entry.index);
              return (
                <NotFoundRow
                  key={key}
                  entry={entry}
                  keep={{ selected: selected.has(key), onToggle: () => onToggleTrack(entry.collection, entry.index) }}
                  onPick={(song) => onPickTrack(entry.collection, entry.index, song)}
                />
              );
            })}
          </ul>
        </section>
      ) : null}

      {missing.length > 0 ? (
        <section aria-labelledby="jspf-not-found" className={notFoundBox()}>
          <span id="jspf-not-found" className={boxTitle()}>
            {t("jspfImport.review.notFound", { count: missing.length })}
          </span>
          <ul className="flex flex-col gap-0.5">
            {missing.map((entry) => (
              <NotFoundRow
                key={trackKey(entry.collection, entry.index)}
                entry={entry}
                keep={null}
                onPick={(song) => onPickTrack(entry.collection, entry.index, song)}
              />
            ))}
          </ul>
        </section>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <div className={foundHead()}>
          <span className={sectionHeader()}>{t("jspfImport.review.found")}</span>
          <input
            className={searchInput()}
            type="search"
            placeholder={t("jspfImport.review.filter")}
            aria-label={t("jspfImport.review.filter")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {preview.collections.map((collection, collectionIndex) => {
          const rows = found.filter((entry) => entry.collection === collectionIndex);
          if (rows.length === 0) return null;
          return (
            <ul
              key={`${collection.name}-${collectionIndex}`}
              aria-label={preview.collections.length > 1 ? collection.name : undefined}
              className={foundList()}
            >
              {preview.collections.length > 1 ? <li className={sectionHeader()}>{collection.name}</li> : null}
              {rows.map((entry) => {
                const key = trackKey(entry.collection, entry.index);
                return (
                  <TrackCoverageRow
                    key={key}
                    entry={entry}
                    selected={selected.has(key)}
                    onToggle={() => onToggleTrack(entry.collection, entry.index)}
                  />
                );
              })}
            </ul>
          );
        })}
      </div>
    </>
  );
}
