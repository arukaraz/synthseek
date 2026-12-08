"use client";

import { useRef } from "react";
import { useTranslation } from "react-i18next";

import {
  ACCEPTED_COVER_TYPES,
  CHOOSE_IMAGE_VALUE,
  OWN_NUMBER_FIELDS,
  OWN_TAG_FIELDS,
  OWN_TAG_LABEL_KEYS,
  OWN_TAG_MAX_LENGTH,
} from "./constants";
import { withCoverChoice, withTagField } from "./helpers";
import { editorHead, editorLabel, editorTable, editorValue, hiddenInput, lineInput, lineSelect } from "./styles";
import type { OwnTagsEditorProps } from "./types";

export function OwnTagsEditor({
  caption,
  hasFileCover,
  tags,
  idPrefix,
  disabled,
  onChange,
  onCommit,
  onCover,
}: OwnTagsEditorProps) {
  const { t } = useTranslation("library");
  const imageRef = useRef<HTMLInputElement>(null);
  const coverId = `${idPrefix}-cover`;

  return (
    <table className={editorTable()}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th colSpan={2} className={editorHead()}>
            {t("dropImport.tags.heading")}
          </th>
        </tr>
      </thead>
      <tbody>
        {OWN_TAG_FIELDS.map((field) => {
          const value = tags[field];
          return (
            <tr key={field}>
              <th scope="row" className={editorLabel()}>
                <label htmlFor={`${idPrefix}-${field}`}>{t(OWN_TAG_LABEL_KEYS[field])}</label>
              </th>
              <td className={editorValue()}>
                <input
                  id={`${idPrefix}-${field}`}
                  type="text"
                  aria-label={t(OWN_TAG_LABEL_KEYS[field])}
                  className={lineInput()}
                  value={value === null ? "" : String(value)}
                  inputMode={OWN_NUMBER_FIELDS.has(field) ? "numeric" : undefined}
                  maxLength={OWN_TAG_MAX_LENGTH}
                  disabled={disabled}
                  onChange={(event) => onChange(withTagField(tags, field, event.target.value))}
                  onBlur={() => onCommit?.()}
                />
              </td>
            </tr>
          );
        })}
        <tr>
          <th scope="row" className={editorLabel()}>
            <label htmlFor={coverId}>{t("dropImport.tags.cover")}</label>
          </th>
          <td className={editorValue()}>
            <select
              id={coverId}
              className={lineSelect()}
              value={tags.cover}
              disabled={disabled}
              onChange={(event) => {
                const choice = event.target.value;
                if (choice === CHOOSE_IMAGE_VALUE) {
                  imageRef.current?.click();
                  return;
                }
                const next = withCoverChoice(tags, choice);
                if (next === null) return;
                onChange(next);
                onCommit?.(next);
              }}
            >
              {hasFileCover ? <option value="file">{t("dropImport.cover.file")}</option> : null}
              {tags.cover === "image" ? <option value="image">{t("dropImport.cover.image")}</option> : null}
              <option value={CHOOSE_IMAGE_VALUE}>
                {t(tags.cover === "image" ? "dropImport.cover.chooseAnother" : "dropImport.cover.choose")}
              </option>
              <option value="none">{t("dropImport.cover.none")}</option>
            </select>
            <input
              ref={imageRef}
              type="file"
              accept={ACCEPTED_COVER_TYPES}
              className={hiddenInput()}
              tabIndex={-1}
              aria-hidden="true"
              onChange={(event) => {
                const image = event.target.files?.[0];
                event.target.value = "";
                if (image) onCover(image);
              }}
            />
          </td>
        </tr>
      </tbody>
    </table>
  );
}
