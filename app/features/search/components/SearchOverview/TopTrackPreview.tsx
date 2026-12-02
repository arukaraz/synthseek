"use client";

import { Button } from "@components/ui/Button";
import { catalogPreviewClip, isSounding, TRACK_PREVIEW, useTrackPreview } from "@hooks/ui/trackPreview";
import { Play, Square } from "lucide-react";
import { useTranslation } from "react-i18next";

import { topPill } from "./styles";
import type { TopTrackPreviewProps } from "./types";

export function TopTrackPreview({ track }: TopTrackPreviewProps) {
  const { t } = useTranslation("components");
  const preview = useTrackPreview(catalogPreviewClip(track.id, track.title));
  const sounding = isSounding(preview.status);
  const seconds = TRACK_PREVIEW.CLIP_SECONDS;

  return (
    <Button
      size="sm"
      className={topPill()}
      aria-label={t(sounding ? "preview.stop" : "preview.play", { title: track.title, seconds })}
      aria-busy={preview.status === "loading"}
      onClick={preview.toggle}
    >
      {sounding ? <Square aria-hidden /> : <Play aria-hidden />}
      {t("preview.label")}
    </Button>
  );
}
