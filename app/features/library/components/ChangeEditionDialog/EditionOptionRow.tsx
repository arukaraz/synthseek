"use client";

import { useTranslation } from "react-i18next";

import { chip, groupInfo, groupTitle, resultHint, resultLine } from "@features/unidentified-files/styles";
import { formatYear } from "@utils/formatters";

import { editionChips, editionRow } from "./styles";
import type { EditionOptionRowProps } from "./types";

export function EditionOptionRow({ option, picked, disabled, onPick }: EditionOptionRowProps) {
  const { t } = useTranslation("library");
  const year = formatYear(option.releaseDate);
  const filesTotal = option.files.length;

  return (
    <button type="button" className={editionRow({ picked })} aria-pressed={picked} disabled={disabled} onClick={onPick}>
      <span className={groupInfo()}>
        <span className={groupTitle()}>{option.name}</span>
        <span className={resultLine()}>
          {year === "" ? null : <span>{year}</span>}
          <span>{t("page.counts.editionSongs", { count: option.tracks })}</span>
          {option.current ? <span className={resultHint()}>{t("editionDialog.current")}</span> : null}
        </span>
      </span>
      <span className={editionChips()}>
        {option.explicit ? <span className={chip({ tone: "neutral" })}>{t("editionDialog.explicit")}</span> : null}
        <span className={chip({ tone: option.fits === filesTotal ? "ok" : "warn" })}>
          {t("dropImport.album.editionFit", { matched: option.fits, total: filesTotal })}
        </span>
      </span>
    </button>
  );
}
