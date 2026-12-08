"use client";

import { useTranslation } from "react-i18next";

import { OWN_TAG_MAX_LENGTH } from "./constants";
import { withTagField } from "./helpers";
import { eachFileRow, lineInput } from "./styles";
import type { MultiFileRowProps } from "./types";

export function MultiFileRow({ file, desk, tags }: MultiFileRowProps) {
  const { t } = useTranslation("library");

  return (
    <div className={eachFileRow()}>
      <input
        type="text"
        inputMode="numeric"
        className={lineInput()}
        value={tags.trackNumber === null ? "" : String(tags.trackNumber)}
        aria-label={t("dropImport.multi.trackNumberOf", { name: file.original_name })}
        onChange={(event) => desk.setDraft(file, withTagField(tags, "trackNumber", event.target.value))}
        onBlur={() => desk.commitTags(file)}
      />
      <input
        type="text"
        className={lineInput()}
        value={tags.title}
        maxLength={OWN_TAG_MAX_LENGTH}
        aria-label={t("dropImport.multi.titleOf", { name: file.original_name })}
        onChange={(event) => desk.setDraft(file, withTagField(tags, "title", event.target.value))}
        onBlur={() => desk.commitTags(file)}
      />
    </div>
  );
}
