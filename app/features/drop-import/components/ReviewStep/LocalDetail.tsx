"use client";

import { FileAudio, Tag, Undo2 } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { Notice } from "@components/ui/Notice";

import { ownTagsComplete, standingOf } from "../../helpers";
import { FileHead } from "./FileHead";
import { FindButton } from "./FindButton";
import { GoesTo } from "./GoesTo";
import { LeaveOutButton } from "./LeaveOutButton";
import { OwnTagsEditor } from "./OwnTagsEditor";
import { PickingDetail } from "./PickingDetail";
import { actions } from "./styles";
import type { FileDeskProps } from "./types";

export function LocalDetail({ file, desk }: FileDeskProps) {
  const { t } = useTranslation("library");

  if (desk.findingId === file.id) return <PickingDetail file={file} desk={desk} />;

  const tags = desk.draftOf(file);
  const waits = standingOf(file) === "needs";
  const saved = file.own_tags;
  const taken = waits && saved !== null && ownTagsComplete(saved);

  return (
    <>
      <FileHead file={file} />
      <Notice variant="info" icon={FileAudio} title={t("dropImport.local.title")}>
        <Trans t={t} i18nKey="dropImport.local.body" components={{ b: <b /> }} />
      </Notice>
      {ownTagsComplete(tags) ? null : <Notice variant="warning" title={t("dropImport.local.incomplete")} />}
      {taken ? (
        <Notice variant="warning" title={t("dropImport.local.takenTitle")}>
          {t(file.destination === null ? "dropImport.local.uncheckedBody" : "dropImport.local.takenBody")}
        </Notice>
      ) : null}

      <OwnTagsEditor
        caption={file.original_name}
        hasFileCover={file.facts?.tags.hasCover === true}
        tags={tags}
        idPrefix={`own-${file.id}`}
        disabled={desk.phase === "adding"}
        onChange={(next) => desk.setDraft(file, next)}
        onCommit={(next) => desk.commitTags(file, next)}
        onCover={(image) => desk.chooseCover(file, image)}
      />

      <div className={actions()}>
        <Button variant="secondary" size="sm" onClick={() => desk.fillFromName(file)}>
          <Tag aria-hidden />
          {t("dropImport.own.fillFromName")}
        </Button>
        <Button variant="ghost" size="sm" disabled={desk.busy} onClick={() => desk.resetTags(file)}>
          <Undo2 aria-hidden />
          {t("dropImport.local.backToFileTags")}
        </Button>
      </div>
      <div className={actions()}>
        <FindButton file={file} desk={desk} />
        <LeaveOutButton file={file} desk={desk} />
      </div>

      <GoesTo destination={waits ? null : file.destination} />
    </>
  );
}
