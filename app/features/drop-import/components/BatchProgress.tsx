"use client";

import { useTranslation } from "react-i18next";

import { FILE_STATUS_KEYS, FILE_STATUS_TONES } from "../constants";
import { batchSegments, segmentWidth, settledPercent } from "../helpers";
import { segmentDot, segmentFill, segmentLegend, segmentLegendItem, segmentTrack, toneFill } from "../styles";
import type { BatchProgressProps } from "../types";

export function BatchProgress({ batch }: BatchProgressProps) {
  const { t } = useTranslation("library");
  const segments = batchSegments(batch);

  return (
    <>
      <div
        role="progressbar"
        aria-label={t("dropImport.check.progressAria")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={settledPercent(batch)}
        className={segmentTrack()}
      >
        {segments.map((segment) => {
          const width = segmentWidth(segment.count, batch.total_files);
          return (
            <span
              key={segment.status}
              data-status={segment.status}
              className={toneFill({ tone: FILE_STATUS_TONES[segment.status], className: segmentFill() })}
              style={{ width }}
            />
          );
        })}
      </div>
      <ul className={segmentLegend()} aria-label={t("dropImport.check.legendAria")}>
        {segments.map((segment) => (
          <li key={segment.status} className={segmentLegendItem()}>
            <span
              aria-hidden
              className={toneFill({ tone: FILE_STATUS_TONES[segment.status], className: segmentDot() })}
            />
            {t(FILE_STATUS_KEYS[segment.status])} {segment.count.toLocaleString()}
          </li>
        ))}
      </ul>
    </>
  );
}
