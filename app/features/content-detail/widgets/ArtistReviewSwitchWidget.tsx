"use client";

import { useArtistIdentity } from "@hooks/api/queries/content-detail";
import { memo } from "react";
import { useTranslation } from "react-i18next";

import { ReviewSideAvatar } from "../components/ReviewSideAvatar";
import { reviewBar, reviewLabel, reviewSwitch, reviewTab, reviewTabName } from "../styles";
import type { ReviewSwitchProps } from "../types";

function ArtistReviewSwitchWidgetComponent({ review, onSwitch }: ReviewSwitchProps) {
  const { t } = useTranslation("contentDetail");
  const [first, second] = review.sides;
  const { data: firstIdentity } = useArtistIdentity({
    catalogArtistId: first.catalogArtistId ?? "",
    artistName: first.name,
  });
  const { data: secondIdentity } = useArtistIdentity({
    catalogArtistId: second.catalogArtistId ?? "",
    artistName: second.name,
  });
  const images = [firstIdentity?.image ?? null, secondIdentity?.image ?? null];

  return (
    <div className={reviewBar()}>
      <span className={reviewLabel()}>{t("review.reviewing")}</span>
      <div className={reviewSwitch()} role="group" aria-label={t("review.switchLabel")}>
        {review.sides.map((side, index) => {
          const active = index === review.current;
          return (
            <button
              key={side.libraryArtistId}
              type="button"
              aria-pressed={active}
              className={reviewTab({ active })}
              onClick={() => {
                if (!active) onSwitch({ ...review, current: index === 0 ? 0 : 1 });
              }}
            >
              <ReviewSideAvatar name={side.name} image={images[index]} />
              <span className={reviewTabName()}>{side.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const ArtistReviewSwitchWidget = memo(ArtistReviewSwitchWidgetComponent);
