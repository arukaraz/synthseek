"use client";

import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { tabEmpty } from "../../styles";
import { AlbumRow } from "./AlbumRow";
import { FileRow } from "./FileRow/FileRow";
import { isRowSelected, rowElement, steppedEntry } from "./helpers";
import { listScroll } from "./styles";
import type { DeskProps } from "./types";

export function ReviewList({ desk }: DeskProps) {
  const { t } = useTranslation("library");
  const listRef = useRef<HTMLDivElement>(null);
  const filter = desk.tab === "needs" ? desk.needFilter : desk.resultFilter;
  const narrowed = desk.query.trim() !== "" || filter !== "all";

  if (desk.entries.length === 0) {
    return (
      <p className={tabEmpty()}>
        {t(
          narrowed
            ? "dropImport.list.noMatches"
            : desk.tab === "needs"
              ? "dropImport.list.noneNeeds"
              : "dropImport.list.noneIdentified"
        )}
      </p>
    );
  }

  const stepFrom = (rowKey: string, direction: 1 | -1) => {
    const next = steppedEntry(desk.entries, rowKey, direction);
    if (next === null) return;
    desk.step(next.selectKey);
    rowElement(listRef.current, next.key)?.focus();
  };

  return (
    <div ref={listRef} role="listbox" aria-label={t("dropImport.list.aria")} className={listScroll()}>
      {desk.entries.map((entry) => {
        const selected = isRowSelected(entry, desk.selection, desk.checked.length);
        const onStep = (direction: 1 | -1) => stepFrom(entry.key, direction);
        return entry.kind === "album" ? (
          <AlbumRow key={entry.key} entry={entry} desk={desk} selected={selected} onStep={onStep} />
        ) : (
          <FileRow key={entry.key} entry={entry} desk={desk} selected={selected} onStep={onStep} />
        );
      })}
    </div>
  );
}
