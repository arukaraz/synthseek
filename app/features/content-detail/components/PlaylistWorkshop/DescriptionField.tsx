"use client";

import { cn } from "@utils/cn";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import { field, fieldLabel, nameInput } from "./styles";
import type { DescriptionFieldProps } from "./types";

export function DescriptionField({ value, maxChars, onChange, onBlur }: DescriptionFieldProps) {
  const { t } = useTranslation("contentDetail");
  const id = useId();

  return (
    <section className={field()}>
      <label htmlFor={id} className={fieldLabel()}>
        {t("workshop.details.description")}
      </label>
      <textarea
        id={id}
        rows={3}
        className={cn(nameInput(), "resize-none")}
        value={value}
        maxLength={maxChars}
        placeholder={t("workshop.details.descriptionPlaceholder")}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
      />
    </section>
  );
}
