"use client";

import { useTranslation } from "react-i18next";

import { segmentWidth } from "../../../helpers";
import { segmentDot, segmentFill, segmentLegend, segmentLegendItem, segmentTrack, toneFill } from "../../../styles";
import { RejectedFilesList } from "../../RejectedFilesList";
import { legendTotal, strip, stripProgress } from "../styles";
import type { ProgressStripProps } from "../types";
import { stripPercent, stripSegments } from "./helpers";

export function ProgressStrip({ counts, phase, rejected, hiddenOnPhone }: ProgressStripProps) {
  const { t } = useTranslation("library");
  const segments = stripSegments(counts, phase);

  return (
    <div className={strip({ hiddenOnPhone })}>
      <div className={stripProgress()}>
        <div
          role="progressbar"
          aria-label={t("dropImport.strip.progressAria")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={stripPercent(counts, phase)}
          className={segmentTrack()}
        >
          {segments.map((segment) => {
            const width = segmentWidth(segment.count, counts.total);
            return (
              <span
                key={segment.key}
                data-segment={segment.key}
                className={toneFill({ tone: segment.tone, className: segmentFill() })}
                style={{ width }}
              />
            );
          })}
        </div>
        <ul className={segmentLegend()} aria-label={t("dropImport.strip.legendAria")}>
          {segments.map((segment) => (
            <li key={segment.key} className={segmentLegendItem()}>
              <span aria-hidden className={toneFill({ tone: segment.tone, className: segmentDot() })} />
              {t(segment.labelKey)} {segment.count.toLocaleString()}
            </li>
          ))}
          <li className={legendTotal()}>{t("dropImport.strip.total", { total: counts.total.toLocaleString() })}</li>
        </ul>
      </div>
      <RejectedFilesList entries={rejected} />
    </div>
  );
}
