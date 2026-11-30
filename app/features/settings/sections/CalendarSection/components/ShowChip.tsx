"use client";

import { Ticket } from "lucide-react";
import { useTranslation } from "react-i18next";

import { isFarShow, showDistanceLabel, showPlace, showStatusLabel, showTown } from "@utils/show-format";

import { chip, chipText, showChipGlyph } from "../styles";
import type { ShowChipProps } from "./types";

export function ShowChip({ show, iso, hasCity, onOpen }: ShowChipProps) {
  const { t } = useTranslation("follows");
  const town = showTown(show);
  const details = [showPlace(show), showStatusLabel(show), showDistanceLabel(show, hasCity)].filter(
    (part) => part !== null && part.length > 0
  );

  return (
    <button
      type="button"
      tabIndex={-1}
      className={chip({ dim: isFarShow(show, hasCity) })}
      aria-label={t("shows.chip", { artist: show.artistName, details: details.join(", ") })}
      onClick={() => onOpen(iso, { kind: "show", id: show.id })}
    >
      <Ticket className={showChipGlyph()} aria-hidden />
      <span className={chipText()}>{town.length > 0 ? `${show.artistName} · ${town}` : show.artistName}</span>
    </button>
  );
}
