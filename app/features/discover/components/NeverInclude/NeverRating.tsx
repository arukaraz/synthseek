"use client";

import { Plus, Star } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";

import { hasNever } from "./helpers";
import { ratingBox, ratingHint, ratingLine, ratingStar, ratingStars, ratingText } from "./styles";
import type { NeverRatingProps } from "./types";

export function NeverRating({ never, max, onAdd }: NeverRatingProps) {
  const { t } = useTranslation("widgets");
  const [stars, setStars] = useState<number | null>(null);
  const added = stars !== null && hasNever(never, { kind: "rating", value: String(stars) });

  return (
    <div className={ratingBox()}>
      <div className={ratingLine()}>
        <span className={ratingText()}>{t("neverInclude.ratedPrefix")}</span>
        <span className={ratingStars()} role="group" aria-label={t("neverInclude.stars")}>
          {Array.from({ length: max }, (_, index) => index + 1).map((value) => (
            <button
              key={value}
              type="button"
              className={ratingStar({ lit: (stars ?? 0) >= value })}
              aria-pressed={stars === value}
              aria-label={t("neverInclude.starCount", { count: value })}
              onClick={() => setStars(value)}
            >
              <Star aria-hidden />
            </button>
          ))}
        </span>
        <span className={ratingText()}>{t("neverInclude.ratedSuffix")}</span>
      </div>
      <div className={ratingLine()}>
        <Button
          variant="secondary"
          size="sm"
          disabled={stars === null || added}
          onClick={() => {
            if (stars !== null) onAdd({ kind: "rating", value: String(stars) });
          }}
        >
          <Plus />
          {stars === null ? t("neverInclude.pickStars") : t("neverInclude.addStars", { count: stars })}
        </Button>
        <span className={ratingHint()}>{t("neverInclude.unrated")}</span>
      </div>
    </div>
  );
}
