"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ContentType } from "@api/__generated__/types";
import { Button } from "@components/ui/Button";
import { Spinner } from "@components/ui/Spinner";
import { useSearchContent } from "@hooks/api";
import { useDebounce } from "@hooks/ui/useDebounce";
import { artworkProxySrc } from "@utils/artworkProxy";
import { formatTrackDuration } from "@utils/formatters";

import { CATALOG_PICKER_LIMIT } from "./constants";
import {
  pickerPanel,
  pickerResultList,
  pickerResultRow,
  pickerSearchInput,
  pickerStatus,
  pickerThumb,
  pickerThumbFallback,
  trackArtist,
  trackInfo,
  trackMeta,
  trackTitle,
} from "./styles";
import type { CatalogTrackPickerProps } from "./types";

export function CatalogTrackPicker({ initialQuery, busy, onPick, onClose }: CatalogTrackPickerProps) {
  const { t } = useTranslation("components");
  const [query, setQuery] = useState(initialQuery);
  const debounced = useDebounce(query);
  const search = useSearchContent(debounced, [ContentType.enum.track], { limit: CATALOG_PICKER_LIMIT });
  const tracks = search.data?.results.tracks?.items ?? [];

  return (
    <div className={pickerPanel()}>
      <div className="flex items-center gap-2">
        <input
          className={pickerSearchInput()}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("catalogTrackPicker.placeholder")}
          aria-label={t("catalogTrackPicker.placeholder")}
        />
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t("catalogTrackPicker.close")}
        </Button>
      </div>

      {search.isLoading && debounced.trim().length > 0 ? (
        <div className="flex justify-center py-3">
          <Spinner size="sm" />
        </div>
      ) : search.isError ? (
        <span className={pickerStatus()}>{t("catalogTrackPicker.error")}</span>
      ) : tracks.length === 0 ? (
        <span className={pickerStatus()}>{t("catalogTrackPicker.empty")}</span>
      ) : (
        <ul className={pickerResultList()}>
          {tracks.map((track) => {
            const image = track.album.images[0]?.url ?? track.images[0]?.url ?? null;
            return (
              <li key={track.id} className={pickerResultRow()}>
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={artworkProxySrc(image)} alt="" loading="lazy" className={pickerThumb()} />
                ) : (
                  <div className={pickerThumbFallback()} aria-hidden="true" />
                )}
                <div className={trackInfo()}>
                  <span className={trackTitle()}>{track.title}</span>
                  <span className={trackArtist()}>{track.artist}</span>
                </div>
                <span className={trackMeta()}>{formatTrackDuration(track.duration_ms)}</span>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => onPick(track)}>
                  {t("catalogTrackPicker.pick")}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
