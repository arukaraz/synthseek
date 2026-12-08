"use client";

import { FileAudio } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { Notice } from "@components/ui/Notice";

import { sectionHeader } from "../../styles";
import { SHARED_TAG_FIELDS } from "./constants";
import { numberedTags } from "./helpers";
import { MultiFileRow } from "./MultiFileRow";
import { SharedTagInput } from "./SharedTagInput/SharedTagInput";
import { actions, eachFileList, formGrid } from "./styles";
import type { DeskProps } from "./types";

export function MultiDetail({ desk }: DeskProps) {
  const { t } = useTranslation("library");
  const files = desk.multi.map((file) => ({ file, tags: desk.draftOf(file) }));

  const numberThem = () => {
    const numbered = numberedTags(files);
    for (const { file, tags } of numbered) desk.setDraft(file, tags);
    desk.saveTagsOf(numbered, t("dropImport.note.numbered"));
  };

  return (
    <>
      <Notice variant="info" icon={FileAudio} title={t("dropImport.multi.title", { count: files.length })}>
        <Trans t={t} i18nKey="dropImport.multi.body" components={{ b: <b /> }} />
      </Notice>
      <div className={formGrid()}>
        {SHARED_TAG_FIELDS.map((field) => (
          <SharedTagInput key={field} desk={desk} field={field} files={files} />
        ))}
      </div>
      <div className={actions()}>
        <Button variant="secondary" size="sm" disabled={desk.busy} onClick={numberThem}>
          {t("dropImport.multi.number", { last: files.length })}
        </Button>
      </div>
      <div className={sectionHeader()}>{t("dropImport.multi.eachFile")}</div>
      <div className={eachFileList()}>
        {files.map(({ file, tags }) => (
          <MultiFileRow key={file.id} file={file} desk={desk} tags={tags} />
        ))}
      </div>
    </>
  );
}
