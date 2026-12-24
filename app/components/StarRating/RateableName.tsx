"use client";

import { useSetTrackRating, useShownRating } from "@hooks/api/mutations/playback";
import { useStarPicking } from "@hooks/ui/useStarPicking";

import { StarBadge } from "./StarBadge";
import { StarPicker } from "./StarPicker";
import { rateName, rateNameContent, rateNamePicker } from "./styles";
import type { RateableNameProps } from "./types";

export function RateableName({ trackId, title, rating, children }: RateableNameProps) {
  const { mutate } = useSetTrackRating();
  const shown = useShownRating(trackId, rating ?? null);
  const { open, show, close, containerRef, triggerRef } = useStarPicking(true);

  return (
    <div ref={containerRef} className={rateName()}>
      <div className={rateNameContent({ hidden: open })}>{children}</div>
      <StarBadge ref={triggerRef} title={title} rating={shown} hidden={open} onOpen={show} />
      {open ? (
        <span className={rateNamePicker()}>
          <StarPicker
            title={title}
            rating={shown}
            focusOnOpen
            onPick={(next, byKeyboard) => {
              mutate({ trackId, rating: next });
              close(byKeyboard);
            }}
          />
        </span>
      ) : null}
    </div>
  );
}
