"use client";

import { ratingCorner, ratingPicker, StarPicker } from "@components/StarRating";
import { useStarPicking } from "@hooks/ui/useStarPicking";
import { cn } from "@utils/cn";
import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LockedControl } from "./LockedControl";
import { labelled } from "./helpers";
import { iconButton } from "./styles";
import type { PlayerTrackButtonProps } from "./types";

export function RatingButton({ view, actions, className }: PlayerTrackButtonProps) {
  const { t } = useTranslation("player");
  const { open, show, close, containerRef, triggerRef } = useStarPicking(false);
  const mark = "@player:size-4 size-5";

  if (view.live !== null) {
    return <LockedControl icon={Star} label={t("rating.label")} className={className} iconClassName={mark} />;
  }

  return (
    <div ref={containerRef} className={className}>
      {open ? (
        <span className={ratingPicker()}>
          <StarPicker
            title={view.track.title}
            rating={view.rating}
            focusOnOpen
            onPick={(next, byKeyboard) => {
              actions.setRating(next);
              close(byKeyboard);
            }}
          />
        </span>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          className={cn(iconButton({ tone: view.rating === null ? "muted" : "favorite" }), "relative")}
          onClick={show}
          {...labelled(view.rating === null ? t("rating.label") : t("rating.badge", { rating: view.rating }))}
        >
          <Star className={cn(mark, view.rating === null ? undefined : "fill-current")} aria-hidden />
          {view.rating === null ? null : (
            <span className={ratingCorner()} aria-hidden>
              {view.rating}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
