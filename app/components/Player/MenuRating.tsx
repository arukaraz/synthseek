"use client";

import {
  menuRating,
  menuRatingLabel,
  menuRatingStar,
  menuRatingStarIcon,
  menuRatingStars,
  nextRatingOf,
  STAR_VALUES,
} from "@components/StarRating";
import { DropdownMenuItem } from "@components/ui/DropdownMenu";
import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { keepMenuOpen } from "./helpers";
import { moreMenuIcon } from "./styles";
import type { MenuRatingProps } from "./types";

export function MenuRating({ title, label, rating, onRate }: MenuRatingProps) {
  const { t } = useTranslation(["discover", "player"]);

  return (
    <div className={menuRating({ place: "menu" })} role="group" aria-label={t("smartList.rateTrack", { title })}>
      <span className={menuRatingLabel()}>
        <Star className={moreMenuIcon()} aria-hidden />
        {label}
      </span>
      <span className={menuRatingStars()}>
        {STAR_VALUES.map((value) => {
          const lit = (rating ?? 0) >= value;
          return (
            <DropdownMenuItem
              key={value}
              role="menuitemradio"
              aria-checked={rating === value}
              aria-label={
                rating === value ? t("player:rating.clear", { count: value }) : t("smartList.rate", { count: value })
              }
              className={menuRatingStar({ lit })}
              onSelect={(event) => {
                keepMenuOpen(event);
                onRate(nextRatingOf(rating, value));
              }}
            >
              <Star className={menuRatingStarIcon({ lit })} aria-hidden />
            </DropdownMenuItem>
          );
        })}
      </span>
    </div>
  );
}
