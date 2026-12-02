"use client";

import { ImageWithFallback } from "@components/ImageWithFallback";
import { RequestSplitButton } from "@components/RequestSplitButton";
import { PreviewButton, PreviewTime } from "@components/ui/PreviewButton";
import { useContentRequestFlow } from "@features/search/components/ContentRequestFlow";
import { catalogPreviewClip, useTrackPreview } from "@hooks/ui/trackPreview";
import { formatTrackDuration } from "@utils/formatters";

import { TRACK_COVER_SIZES } from "./constants";
import { canRequestTrack, trackCoverOf } from "./helpers";
import {
  trackAction,
  trackCover,
  trackCoverPreview,
  trackDuration,
  trackRow,
  trackSub,
  trackText,
  trackTitle,
} from "./styles";
import { TrackStateBadge } from "./TrackStateBadge";
import type { CatalogTrackRowProps } from "./types";

export function CatalogTrackRow({ track, state, slot }: CatalogTrackRowProps) {
  const { requestResult } = useContentRequestFlow();
  const preview = useTrackPreview(catalogPreviewClip(track.id, track.title, slot));
  const hasPreview = track.preview_url !== null;

  return (
    <li className={trackRow({ previewing: preview.active })} data-cy="catalog-track-row">
      <div className={trackCover()}>
        <ImageWithFallback src={trackCoverOf(track)} alt="" fill sizes={TRACK_COVER_SIZES} />
        {hasPreview ? (
          <span className={trackCoverPreview()}>
            <PreviewButton
              title={track.title}
              status={preview.status}
              clock={preview.clock}
              available
              onToggle={preview.toggle}
              tone="cover"
            />
          </span>
        ) : null}
      </div>

      <div className={trackText()}>
        <span className={trackTitle()}>{track.title}</span>
        <span className={trackSub()}>{track.album.name ? `${track.artist} · ${track.album.name}` : track.artist}</span>
      </div>

      <span className={trackDuration()}>
        {preview.clock ? <PreviewTime clock={preview.clock} /> : formatTrackDuration(track.duration_ms)}
      </span>

      <div className={trackAction()}>
        {state ? <TrackStateBadge state={state} /> : null}
        {canRequestTrack(state) ? (
          <RequestSplitButton
            name={track.title}
            size="sm"
            tone="ghost"
            onRequest={() => requestResult(track)}
            onCustomize={() => requestResult(track, "customize")}
            dataCy="catalog-track-request"
          />
        ) : null}
      </div>
    </li>
  );
}
