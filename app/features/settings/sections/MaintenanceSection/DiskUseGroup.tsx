"use client";

import { useId } from "react";
import { useTranslation } from "react-i18next";

import { DiskUseRow } from "./DiskUseRow";
import { diskUseGroupHeading, diskUseList } from "./styles";
import type { DiskUseGroupProps } from "./types";

export function DiskUseGroup({ group, rows, scaleBytes }: DiskUseGroupProps) {
  const { t } = useTranslation("settings");
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className={diskUseGroupHeading()}>
        {t(`maintenance.disk.use.groups.${group}`)}
      </h3>
      <ul className={diskUseList()}>
        {rows.map((row) => (
          <DiskUseRow key={row.key} row={row} scaleBytes={scaleBytes} />
        ))}
      </ul>
    </section>
  );
}
