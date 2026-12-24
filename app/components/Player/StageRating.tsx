"use client";

import { stageRating, stageRatingCaption, stageRatingStars, StarPicker } from "@components/StarRating";
import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LockedControl } from "./LockedControl";
import type { StageRatingProps } from "./types";

export function StageRating({ view, actions, align = "start" }: StageRatingProps) {
  const { t } = useTranslation("player");

  if (view.live !== null) {
    return <LockedControl icon={Star} label={t("rating.label")} size="stage" iconClassName="size-4" />;
  }

  return (
    <div className={stageRating({ align })}>
      <div className={stageRatingStars({ align })}>
        <StarPicker
          key={view.track.id}
          title={view.track.title}
          rating={view.rating}
          size="stage"
          onPick={(next) => actions.setRating(next)}
        />
      </div>
      <span className={stageRatingCaption()}>{view.rating === null ? t("rating.notRated") : t("rating.yours")}</span>
    </div>
  );
}
