"use client";

import { useTranslation } from "react-i18next";

import { releaseStateInfo } from "@components/ReleaseState";

import { chip, chipAccent, chipGlyph, chipText } from "../styles";
import type { ReleaseChipProps } from "./types";

export function ReleaseChip({ release, iso, onOpen }: ReleaseChipProps) {
  const { t } = useTranslation("follows");
  const info = releaseStateInfo(release.state, release.autoRequest);
  const Glyph = info.glyph;
  const type = t(`types.${release.type}`);

  return (
    <button
      type="button"
      tabIndex={-1}
      className={chip({ dim: release.reissue || release.type === "single" || release.type === "other" })}
      aria-label={t("releases.chip", {
        artist: release.artistName,
        title: release.title,
        type: release.reissue ? `${type}, ${t("releases.reissue")}` : type,
        state: t(info.labelKey),
      })}
      onClick={() => onOpen(iso, { kind: "release", id: release.releaseId })}
    >
      <span className={chipAccent()} aria-hidden />
      <span className={chipText()}>
        {release.artistName}: {release.title}
      </span>
      <span className={chipGlyph()} aria-hidden>
        <Glyph />
      </span>
    </button>
  );
}
