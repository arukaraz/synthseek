"use client";

import { ChevronRight, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "react-i18next";

import { formatBytesParts } from "@utils/formatters";
import { triggerHashTargetGlow } from "@utils/hash-target-glow";

import { diskUseDetailParams, percent } from "./helpers";
import {
  diskUseBarFill,
  diskUseBarTrack,
  diskUseDetail,
  diskUseFigure,
  diskUseLink,
  diskUseMuted,
  diskUseName,
  diskUseNumber,
  diskUseRow,
  diskUseUnit,
} from "./styles";
import type { DiskUseRowProps } from "./types";

export function DiskUseRow({ row, scaleBytes }: DiskUseRowProps) {
  const { t } = useTranslation("settings");
  const name = t(`maintenance.disk.use.rows.${row.key}`);
  const target = row.target;
  const measured = row.state === "measured";
  const empty = measured && row.sizeBytes <= 0;
  const hasBar = measured && !empty;
  const over = row.detail?.kind === "overLimit";
  const parts = formatBytesParts(row.sizeBytes);
  const width = percent(row.sizeBytes / scaleBytes);

  return (
    <li className={diskUseRow()}>
      {target.kind === "link" ? (
        <Link href={target.href} className={diskUseLink()}>
          {name}
          <ChevronRight aria-hidden />
        </Link>
      ) : (
        <button type="button" className={diskUseName()} onClick={() => triggerHashTargetGlow(target.anchor)}>
          {name}
        </button>
      )}
      <div className={diskUseBarTrack()} aria-hidden="true">
        {hasBar ? <div className={diskUseBarFill({ over })} style={{ width }} /> : null}
      </div>
      <div className={diskUseFigure()}>
        {hasBar ? (
          <>
            <span className={diskUseNumber()}>{parts.value}</span>
            <span className={diskUseUnit()}>{parts.unit}</span>
          </>
        ) : (
          <span className={diskUseMuted()}>
            {row.state === "measured" ? t("maintenance.disk.use.empty") : t(`maintenance.disk.use.states.${row.state}`)}
          </span>
        )}
      </div>
      <div className={diskUseDetail({ over })}>
        {hasBar && row.detail ? (
          <>
            {over ? <TriangleAlert className="size-3.5 shrink-0" aria-hidden /> : null}
            {t(`maintenance.disk.use.detail.${row.detail.kind}`, diskUseDetailParams(row.detail))}
          </>
        ) : null}
      </div>
    </li>
  );
}
