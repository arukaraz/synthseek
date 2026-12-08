"use client";

import { useTranslation } from "react-i18next";

import { CompareRow, CompareTable } from "@components/CompareTable";

import { detailsHint, sectionHeader } from "../../../styles";
import { TWIN_ROW_LABEL_KEYS } from "../constants";
import { LeaveOutButton } from "../LeaveOutButton";
import { MatchedSong } from "../MatchedSong";
import { actions } from "../styles";
import { TwinCopy } from "../TwinCopy";
import type { TwinDetailProps } from "../types";
import { twinCompareRows } from "./helpers";

export function TwinDetail({ file, desk, fellows }: TwinDetailProps) {
  const { t } = useTranslation("library");
  const [first, second] = fellows;
  const pair = fellows.length === 2 && first !== undefined && second !== undefined;
  const firstLabel = t("dropImport.twin.first");
  const secondLabel = t("dropImport.twin.second");

  return (
    <>
      <div className={sectionHeader()}>{t(pair ? "dropImport.twin.bothAre" : "dropImport.twin.allAre")}</div>
      {file.match === null ? null : <MatchedSong match={file.match} />}
      <p className={detailsHint()}>{t(pair ? "dropImport.twin.hintTwo" : "dropImport.twin.hintMany")}</p>

      {fellows.map((copy, index) => (
        <TwinCopy
          key={copy.id}
          file={copy}
          desk={desk}
          label={
            pair ? (index === 0 ? firstLabel : secondLabel) : t("dropImport.twin.fileNumber", { number: index + 1 })
          }
        />
      ))}

      {pair ? (
        <CompareTable
          caption={file.match?.title ?? file.original_name}
          leftHeading={firstLabel}
          rightHeading={secondLabel}
        >
          {twinCompareRows(first, second, t("dropImport.quality.unknown")).map((row) => (
            <CompareRow
              key={row.key}
              label={t(TWIN_ROW_LABEL_KEYS[row.key])}
              requested={row.first}
              found={row.second}
              differs={row.first !== row.second}
            />
          ))}
        </CompareTable>
      ) : null}

      <div className={actions()}>
        <LeaveOutButton
          file={file}
          desk={desk}
          label={t(pair ? "dropImport.twin.leaveBoth" : "dropImport.twin.leaveAll")}
        />
      </div>
    </>
  );
}
