"use client";

import { Copy } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { Notice } from "@components/ui/Notice";

import { qualityText } from "../../helpers";
import { sectionHeader } from "../../styles";
import { FileHead } from "./FileHead";
import { FindButton } from "./FindButton";
import { GoesTo } from "./GoesTo";
import { leftOutCopyOf } from "./helpers";
import { LeaveOutButton } from "./LeaveOutButton";
import { MatchedSong } from "./MatchedSong";
import { PickingDetail } from "./PickingDetail";
import { SavedTable } from "./SavedTable/SavedTable";
import { SignalChips } from "./SignalChips";
import { actions, noticeAction } from "./styles";
import type { FileDeskProps } from "./types";

export function ReadyDetail({ file, desk }: FileDeskProps) {
  const { t } = useTranslation("library");
  const match = file.match;

  if (desk.findingId === file.id || match === null) return <PickingDetail file={file} desk={desk} />;

  const unknown = t("dropImport.quality.unknown");
  const leftOut = leftOutCopyOf(file, desk.batch.files);

  return (
    <>
      <FileHead file={file} />
      <div className={sectionHeader()}>{t("dropImport.ready.matchedTo")}</div>
      <MatchedSong match={match} chips={<SignalChips file={file} />} />

      {leftOut === null ? null : (
        <Notice variant="info" icon={Copy} title={t("dropImport.twin.noticeTitle")}>
          <span>
            <Trans
              t={t}
              i18nKey="dropImport.twin.noticeBody"
              values={{ quality: qualityText(file.facts?.quality ?? null, unknown), name: leftOut.original_name }}
              components={{ b: <b /> }}
            />
          </span>
          <div className={noticeAction()}>
            <Button variant="secondary" size="sm" disabled={desk.busy} onClick={() => desk.swapTwin(leftOut)}>
              {t("dropImport.twin.useOther")}
            </Button>
          </div>
        </Notice>
      )}

      {file.collision_choice === "mine" ? (
        <Notice variant="info" icon={Copy} title={t("dropImport.copy.replacesTitle")}>
          {t("dropImport.copy.replacesBody", { quality: qualityText(file.collision?.existing ?? null, unknown) })}
        </Notice>
      ) : null}

      <div className={actions()}>
        <FindButton file={file} desk={desk} label={t("dropImport.action.notThisSong")} />
        <LeaveOutButton file={file} desk={desk} />
      </div>

      <SavedTable file={file} match={match} />
      <GoesTo destination={file.destination} />
    </>
  );
}
