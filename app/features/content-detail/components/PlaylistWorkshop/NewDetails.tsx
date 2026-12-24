"use client";

import { Fragment, useId } from "react";
import { useTranslation } from "react-i18next";

import { PLAYLIST_VISIBILITY_OPTIONS } from "../../constants";
import { ChoiceGrid } from "./ChoiceGrid";
import { NEW_PLAYLIST_TYPES } from "./constants";
import { DescriptionField } from "./DescriptionField";
import { detailsBody, factTerm, factValue, facts, field, fieldLabel, nameInput } from "./styles";
import type { NewDetailsProps } from "./types";
import { WorkshopField } from "./WorkshopField";

export function NewDetails({
  name,
  description,
  type,
  typeLocked,
  visibility,
  origin,
  trackCount,
  minutes,
  inLibrary,
  facts: extra,
  onName,
  onDescription,
  onType,
  onVisibility,
}: NewDetailsProps) {
  const { t } = useTranslation("contentDetail");
  const nameId = useId();

  return (
    <div className={detailsBody()}>
      <section className={field()}>
        <label htmlFor={nameId} className={fieldLabel()}>
          {t("workshop.details.name")}
        </label>
        <input
          id={nameId}
          type="text"
          className={nameInput()}
          value={name}
          placeholder={t("workshop.newName")}
          onChange={(event) => onName(event.target.value)}
        />
      </section>

      <DescriptionField value={description} onChange={onDescription} />

      <WorkshopField label={t("workshop.details.type")}>
        <ChoiceGrid
          value={type}
          locked={typeLocked}
          onChange={onType}
          options={NEW_PLAYLIST_TYPES.map((option) => ({
            value: option,
            title: t(`workshop.details.${option}`),
            hint: t(`workshop.details.${option}Hint`),
          }))}
        />
      </WorkshopField>

      <WorkshopField label={t("workshop.details.visibility")}>
        <ChoiceGrid
          value={visibility}
          onChange={onVisibility}
          options={PLAYLIST_VISIBILITY_OPTIONS.map((option) => ({
            value: option,
            title: t(`workshop.details.${option}`),
            hint: t(`workshop.details.${option}Hint`),
          }))}
        />
      </WorkshopField>

      <WorkshopField label={t("workshop.details.about")}>
        <dl className={facts()}>
          <dt className={factTerm()}>{t("workshop.details.origin")}</dt>
          <dd className={factValue()}>{origin ?? t("workshop.details.createdHere")}</dd>
          <dt className={factTerm()}>{t("workshop.details.type")}</dt>
          <dd className={factValue()}>{t(`workshop.details.${type}`)}</dd>
          <dt className={factTerm()}>{t("stats.tracks")}</dt>
          <dd className={factValue()}>{trackCount}</dd>
          <dt className={factTerm()}>{t("workshop.details.inLibrary")}</dt>
          <dd className={factValue()}>{t("workshop.details.inLibraryValue", { inLibrary, total: trackCount })}</dd>
          <dt className={factTerm()}>{t("workshop.details.length")}</dt>
          <dd className={factValue()}>{t("workshop.minutes", { count: minutes })}</dd>
          {extra.map((fact) => (
            <Fragment key={fact.label}>
              <dt className={factTerm()}>{fact.label}</dt>
              <dd className={factValue()}>{fact.value}</dd>
            </Fragment>
          ))}
        </dl>
      </WorkshopField>
    </div>
  );
}
