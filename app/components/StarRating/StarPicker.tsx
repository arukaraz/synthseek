"use client";

import { Star } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { STAR_VALUES } from "./constants";
import { focusStar, nextRatingOf, steppedStar } from "./helpers";
import { starButton, starGroup, starIcon } from "./styles";
import type { StarPickerProps } from "./types";

export function StarPicker({ title, rating, size = "row", focusOnOpen = false, onPick }: StarPickerProps) {
  const { t } = useTranslation(["discover", "player"]);
  const groupRef = useRef<HTMLSpanElement>(null);
  const initial = useRef(rating ?? 1);

  useEffect(() => {
    if (focusOnOpen) focusStar(groupRef.current, initial.current);
  }, [focusOnOpen]);

  return (
    <span
      ref={groupRef}
      className={starGroup()}
      role="radiogroup"
      tabIndex={-1}
      aria-label={t("smartList.rateTrack", { title })}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === "Tab") return;
        event.stopPropagation();
      }}
    >
      {STAR_VALUES.map((value) => {
        const lit = (rating ?? 0) >= value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={
              rating === value ? t("player:rating.clear", { count: value }) : t("smartList.rate", { count: value })
            }
            tabIndex={value === (rating ?? 1) ? 0 : -1}
            className={starButton({ lit })}
            onClick={(event) => {
              event.preventDefault();
              onPick(nextRatingOf(rating, value), event.detail === 0);
            }}
            onKeyDown={(event) => {
              const target = steppedStar(event.key, value);
              if (target === null) return;
              event.preventDefault();
              focusStar(groupRef.current, target);
            }}
          >
            <Star className={starIcon({ size, lit })} aria-hidden />
          </button>
        );
      })}
    </span>
  );
}
