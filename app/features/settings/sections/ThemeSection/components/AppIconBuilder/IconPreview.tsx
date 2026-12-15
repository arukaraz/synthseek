"use client";

import { appIconSvg, svgDataUrl } from "@theme/app-icon";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { PREVIEW_SIZE } from "./constants";
import { sectionCopyOf, shapeRadius, spotPosition } from "./helpers";
import { previewFrame, previewImage, previewStage, spotButton } from "./styles";
import type { IconPreviewProps, SectionCopy } from "./types";

export function IconPreview({ config, shape, spots, showSpots, selected, onPick }: IconPreviewProps) {
  const { t } = useTranslation("themeEditor");
  const copy: Record<string, SectionCopy> = t("appIcon.sections", { returnObjects: true });
  const source = useMemo(
    () => svgDataUrl(appIconSvg(config, shape === "any" ? "any" : "maskable", PREVIEW_SIZE)),
    [config, shape]
  );

  return (
    <div className={previewStage()}>
      <div className={previewFrame()} style={{ borderRadius: shapeRadius(shape) }}>
        <img className={previewImage()} src={source} alt={t("appIcon.previewAlt")} />
      </div>
      {showSpots
        ? spots.map((spot, index) => {
            const name = sectionCopyOf(copy, spot.id).name;
            return (
              <button
                key={spot.id}
                type="button"
                className={spotButton({ active: selected === spot.id })}
                style={spotPosition(spot)}
                aria-label={t("appIcon.edit", { name })}
                aria-pressed={selected === spot.id}
                title={name}
                onClick={() => onPick(spot.id)}
              >
                {index + 1}
              </button>
            );
          })
        : null}
    </div>
  );
}
