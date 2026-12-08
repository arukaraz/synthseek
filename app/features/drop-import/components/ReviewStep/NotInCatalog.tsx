"use client";

import { Save, Tag } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { InfoTooltip } from "@components/ui/InfoTooltip";

import { ownTagsComplete } from "../../helpers";
import { footerNote } from "../../styles";
import { LeaveOutButton } from "./LeaveOutButton";
import { OwnTagsEditor } from "./OwnTagsEditor";
import { actions, block, blockTitle, blockTitleRow } from "./styles";
import type { FileDeskProps } from "./types";

export function NotInCatalog({ file, desk }: FileDeskProps) {
  const { t } = useTranslation("library");
  const tags = desk.draftOf(file);
  const complete = ownTagsComplete(tags);

  return (
    <div className={block()}>
      <div className={blockTitleRow()}>
        <span className={blockTitle()}>{t("dropImport.own.title")}</span>
        <InfoTooltip
          triggerLabel={t("dropImport.own.infoTrigger")}
          description={t("dropImport.own.info")}
          side="top"
          align="start"
        />
      </div>
      <OwnTagsEditor
        caption={file.original_name}
        hasFileCover={file.facts?.tags.hasCover === true}
        tags={tags}
        idPrefix={`draft-${file.id}`}
        disabled={desk.phase === "adding"}
        onChange={(next) => desk.setDraft(file, next)}
        onCover={(image) => desk.chooseCover(file, image)}
      />
      <div className={actions()}>
        <Button
          variant="secondary"
          size="sm"
          disabled={!complete || desk.busy}
          onClick={() => desk.saveTags(file, tags)}
        >
          <Save aria-hidden />
          {t("dropImport.own.save")}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => desk.fillFromName(file)}>
          <Tag aria-hidden />
          {t("dropImport.own.fillFromName")}
        </Button>
        {complete ? null : <span className={footerNote()}>{t("dropImport.own.needsTitleArtist")}</span>}
        <LeaveOutButton file={file} desk={desk} />
      </div>
    </div>
  );
}
