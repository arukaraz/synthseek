"use client";

import { RateableName } from "./RateableName";
import type { RateNameProps } from "./types";

export function RateName({ trackId, title, rating, children }: RateNameProps) {
  if (trackId === null) return children;

  return (
    <RateableName key={trackId} trackId={trackId} title={title} rating={rating}>
      {children}
    </RateableName>
  );
}
