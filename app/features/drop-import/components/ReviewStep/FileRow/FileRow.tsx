"use client";

import { useTranslation } from "react-i18next";

import { pickerThumb, trackArtist, trackInfo, trackTitle } from "@components/CatalogTrackPicker/styles";
import { Checkbox } from "@components/ui/Checkbox";

import { statusChip } from "../../../styles";
import { CoverThumb } from "../CoverThumb";
import { isCheckable } from "../helpers";
import { RowShell } from "../RowShell";
import { checkSlot } from "../styles";
import type { FileRowProps } from "../types";
import { rowChipOf, rowCoverOf, rowSubtitleText, rowTextOf } from "./helpers";

export function FileRow({ entry, desk, selected, onStep }: FileRowProps) {
  const { t } = useTranslation("library");
  const { file } = entry;
  const text = rowTextOf(entry);
  const chip = rowChipOf(entry, desk.phase);

  return (
    <RowShell
      rowKey={entry.key}
      selected={selected}
      dimmed={entry.standing === "waiting"}
      onSelect={() => desk.select(entry.selectKey)}
      onStep={onStep}
    >
      <span className={checkSlot()}>
        {isCheckable(entry, desk.model, desk.phase) ? (
          <Checkbox
            checked={desk.checked.some((checked) => checked.id === file.id)}
            aria-label={t("dropImport.row.select", { name: file.original_name })}
            onClick={(event) => event.stopPropagation()}
            onCheckedChange={() => desk.toggleChecked(file.id)}
          />
        ) : null}
      </span>
      <CoverThumb cover={rowCoverOf(entry)} className={pickerThumb()} />
      <span className={trackInfo()}>
        <span className={trackTitle()}>{text.title ?? t("dropImport.row.untitled")}</span>
        <span className={trackArtist()}>{rowSubtitleText(file, text.subtitle, t)}</span>
      </span>
      <span className={statusChip({ tone: chip.tone })}>{t(chip.key)}</span>
    </RowShell>
  );
}
