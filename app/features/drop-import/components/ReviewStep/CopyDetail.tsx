"use client";

import { useTranslation } from "react-i18next";

import { CompareFactRow, CompareRow, CompareTable } from "@components/CompareTable";
import { Button } from "@components/ui/Button";

import { qualityText } from "../../helpers";
import { detailsHint, sectionHeader } from "../../styles";
import { FileHead } from "./FileHead";
import { MatchedSong } from "./MatchedSong";
import { copyChoices } from "./styles";
import type { FileDeskProps } from "./types";

export function CopyDetail({ file, desk }: FileDeskProps) {
  const { t } = useTranslation("library");
  const collision = file.collision;

  if (collision === null) return <FileHead file={file} />;

  const unknown = t("dropImport.quality.unknown");
  const existing = qualityText(collision.existing, unknown);
  const candidate = qualityText(collision.candidate, unknown);
  const keepOld = t("dropImport.copy.keepOld");
  const useNew = t("dropImport.copy.useNew");

  return (
    <>
      <FileHead file={file} />
      {file.match === null ? null : (
        <>
          <div className={sectionHeader()}>{t("dropImport.itIs")}</div>
          <MatchedSong match={file.match} />
        </>
      )}
      <p className={detailsHint()}>
        {t(collision.candidate === null ? "dropImport.copy.unreadable" : "dropImport.copy.which")}
      </p>
      <CompareTable
        caption={file.original_name}
        leftHeading={t("dropImport.copy.inLibrary")}
        rightHeading={t("dropImport.copy.thisFile")}
      >
        <CompareRow
          label={t("dropImport.compare.quality")}
          requested={existing}
          found={candidate}
          differs={existing !== candidate}
        />
        <CompareFactRow label={t("dropImport.tags.album")} value={collision.album} />
      </CompareTable>
      <div role="group" aria-label={t("dropImport.copy.groupAria")} className={copyChoices()}>
        <Button
          variant="outline"
          size="sm"
          disabled={desk.busy}
          aria-label={t("dropImport.copy.choiceAria", { choice: keepOld, quality: existing })}
          onClick={() => desk.resolveCopy(file, "existing")}
        >
          {keepOld}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={desk.busy}
          aria-label={t("dropImport.copy.choiceAria", { choice: useNew, quality: candidate })}
          onClick={() => desk.resolveCopy(file, "mine")}
        >
          {useNew}
        </Button>
      </div>
    </>
  );
}
