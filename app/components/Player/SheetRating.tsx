"use client";

import { menuRating, menuRatingLabel, StarPicker } from "@components/StarRating";
import { Star } from "lucide-react";

import { moreMenuIcon } from "./styles";
import type { MenuRatingProps } from "./types";

export function SheetRating({ title, label, rating, onRate }: MenuRatingProps) {
  return (
    <div className={menuRating()}>
      <span className={menuRatingLabel()}>
        <Star className={moreMenuIcon()} aria-hidden />
        {label}
      </span>
      <StarPicker title={title} rating={rating} onPick={(next) => onRate(next)} />
    </div>
  );
}
