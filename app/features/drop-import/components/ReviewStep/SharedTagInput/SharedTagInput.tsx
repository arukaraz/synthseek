"use client";

import { useTranslation } from "react-i18next";

import { pickerField } from "../../../styles";
import { OWN_NUMBER_FIELDS, OWN_TAG_LABEL_KEYS, OWN_TAG_MAX_LENGTH } from "../constants";
import { lineInput } from "../styles";
import type { SharedTagInputProps } from "../types";
import { changedTags, sharedTagOf, withSharedTag } from "./helpers";

export function SharedTagInput({ desk, field, files }: SharedTagInputProps) {
  const { t } = useTranslation("library");
  const shared = sharedTagOf(
    files.map(({ tags }) => tags),
    field
  );

  return (
    <label className={pickerField()}>
      {t(OWN_TAG_LABEL_KEYS[field])}
      <input
        type="text"
        className={lineInput()}
        value={shared ?? ""}
        placeholder={shared === null ? t("dropImport.multi.different") : undefined}
        inputMode={OWN_NUMBER_FIELDS.has(field) ? "numeric" : undefined}
        maxLength={OWN_TAG_MAX_LENGTH}
        onChange={(event) => {
          for (const { file, tags } of files) desk.setDraft(file, withSharedTag(tags, field, event.target.value));
        }}
        onBlur={() => {
          const changed = changedTags(files);
          desk.saveTagsOf(changed, t("dropImport.note.tagsSavedMany", { count: changed.length }));
        }}
      />
    </label>
  );
}
