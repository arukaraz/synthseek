"use client";

import { Music } from "lucide-react";
import { useState } from "react";

import { artworkProxySrc } from "@utils/artworkProxy";
import { cn } from "@utils/cn";

import { thumbFallback } from "./styles";
import type { CoverThumbProps } from "./types";

export function CoverThumb({ cover, className }: CoverThumbProps) {
  const src = cover.kind === "none" ? null : cover.kind === "catalog" ? artworkProxySrc(cover.url) : cover.src;
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  if (src === null || brokenSrc === src) {
    return (
      <span className={cn(className, thumbFallback())} aria-hidden="true">
        <Music className="size-4" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" loading="lazy" className={className} onError={() => setBrokenSrc(src)} />
  );
}
