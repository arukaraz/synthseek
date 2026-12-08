"use client";

import { useTranslation } from "react-i18next";

import { detailsHint, pickerHint } from "../../styles";
import { LeaveOutButton } from "./LeaveOutButton";
import { NotInCatalog } from "./NotInCatalog";
import { SongFinder } from "./SongFinder";
import { actions } from "./styles";
import type { PickOrFillProps } from "./types";

export function PickOrFill({ file, desk, hint, closable }: PickOrFillProps) {
  const { t } = useTranslation("library");

  return (
    <>
      <div>
        <p className={pickerHint()}>{hint}</p>
        <SongFinder key={file.id} file={file} desk={desk} closable={closable} />
      </div>
      {file.own_tags !== null ? null : desk.trusted ? (
        <NotInCatalog file={file} desk={desk} />
      ) : (
        <>
          <p className={detailsHint()}>{t("dropImport.own.memberNote")}</p>
          <div className={actions()}>
            <LeaveOutButton file={file} desk={desk} />
          </div>
        </>
      )}
    </>
  );
}
