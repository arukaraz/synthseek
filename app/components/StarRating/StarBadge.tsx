"use client";

import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { starBadge, starIcon } from "./styles";
import type { StarBadgeProps } from "./types";

export function StarBadge({ title, rating, hidden, ref, onOpen }: StarBadgeProps) {
  const { t } = useTranslation("player");

  return (
    <button
      ref={ref}
      type="button"
      className={starBadge({ rated: rating !== null, hidden })}
      aria-label={rating === null ? t("rating.add", { title }) : t("rating.change", { title, rating })}
      title={rating === null ? t("rating.notRated") : t("rating.value", { rating })}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onOpen();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") event.stopPropagation();
      }}
    >
      <Star className={starIcon({ lit: rating !== null, size: "row" })} aria-hidden />
      {rating === null ? null : <span aria-hidden>{rating}</span>}
    </button>
  );
}
