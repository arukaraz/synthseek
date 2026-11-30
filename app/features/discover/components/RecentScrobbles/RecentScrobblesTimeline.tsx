"use client";

import { FadeScroll } from "@components/FadeScroll";

import { CoverArt } from "../WidgetRow/CoverArt";
import { describeScrobbleAge } from "./helpers";
import {
  timeline,
  timelineScroller,
  timelineArtist,
  timelineCopy,
  timelineCover,
  timelineDot,
  timelineNode,
  timelineRow,
  timelineTime,
  timelineTitle,
} from "./styles";
import type { RecentScrobblesTimelineProps } from "./types";

export function RecentScrobblesTimeline({ scrobbles, onOpenArtist }: RecentScrobblesTimelineProps) {
  const nowMs = Date.now();

  return (
    <FadeScroll className={timelineScroller()}>
      <ol className={timeline()}>
        {scrobbles.map((scrobble) => (
          <li key={scrobble.id} className={timelineRow()}>
            <span className={timelineTime()}>{describeScrobbleAge(scrobble.playedAt, nowMs)}</span>
            <span className={timelineNode()} aria-hidden>
              <span className={timelineDot()} />
            </span>
            <span className={timelineCover()}>
              <CoverArt src={scrobble.albumImage} seed={scrobble.id} sizes="36px" />
            </span>
            <span className={timelineCopy()}>
              <span className={timelineTitle()}>{scrobble.title}</span>
              <button type="button" className={timelineArtist()} onClick={() => onOpenArtist(scrobble.artist)}>
                {scrobble.artist}
              </button>
            </span>
          </li>
        ))}
      </ol>
    </FadeScroll>
  );
}
