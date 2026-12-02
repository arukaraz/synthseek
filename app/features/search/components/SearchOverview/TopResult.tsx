"use client";

import { ContentType } from "@api/__generated__/types";
import { AlbumStateBadge, canRequestTrack, TrackStateBadge } from "@components/CatalogBrowse";
import { ImageWithFallback } from "@components/ImageWithFallback";
import { RequestSplitButton } from "@components/RequestSplitButton";
import { Button } from "@components/ui/Button";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import { useContentRequestFlow } from "../ContentRequestFlow";
import { TOP_RESULT_SIZES } from "./constants";
import { topCoverOf, topLineOf, topNameOf } from "./helpers";
import { topActions, topCard, topCover, topEyebrow, topExact, topMeta, topName, topPill, topText } from "./styles";
import { TopTrackPreview } from "./TopTrackPreview";
import type { TopResultProps } from "./types";

export function TopResult({ item, exact, trackState, albumState }: TopResultProps) {
  const { t } = useTranslation("search");
  const eyebrowId = useId();
  const { openForResult, requestResult } = useContentRequestFlow();
  const name = topNameOf(item);
  const line = topLineOf(item, t);

  return (
    <section className={topCard()} aria-labelledby={eyebrowId} data-cy="search-top-result">
      <span className={topCover({ round: item.type === ContentType.enum.artist })}>
        <ImageWithFallback src={topCoverOf(item)} alt="" fill sizes={TOP_RESULT_SIZES} priority />
        {albumState ? <AlbumStateBadge state={albumState} /> : null}
      </span>
      <div className={topText()}>
        <p id={eyebrowId} className={`${topEyebrow()} type-text-${item.type}`}>
          <span>
            {t("results.topResult")} · {t(`results.types.${item.type}`)}
          </span>
          {exact ? <span className={topExact()}>{t("results.exactMatch")}</span> : null}
        </p>
        <p className={topName()}>{name}</p>
        <p className={topMeta()}>
          {line ? <span>{line}</span> : null}
          {trackState ? <TrackStateBadge state={trackState} /> : null}
        </p>
      </div>
      <div className={topActions()}>
        {item.type === ContentType.enum.track ? (
          <>
            {item.preview_url !== null ? <TopTrackPreview track={item} /> : null}
            {canRequestTrack(trackState) ? (
              <RequestSplitButton
                name={name}
                size="sm"
                onRequest={() => requestResult(item)}
                onCustomize={() => requestResult(item, "customize")}
                dataCy="search-top-request"
              />
            ) : null}
          </>
        ) : (
          <Button size="sm" className={topPill()} onClick={() => openForResult(item)}>
            {t(`results.view.${item.type}`)}
          </Button>
        )}
      </div>
    </section>
  );
}
