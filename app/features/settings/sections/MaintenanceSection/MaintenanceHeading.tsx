"use client";

import { useTranslation } from "react-i18next";

import { InfoTooltip } from "@components/ui/InfoTooltip";

import { cardDescription, cardTitle } from "../../styles";
import { maintenanceHeader, maintenanceTitle } from "./styles";
import type { MaintenanceHeadingProps } from "./types";

export function MaintenanceHeading({ surface, descriptionAsTooltip = false }: MaintenanceHeadingProps) {
  const { t } = useTranslation("settings");
  const description = t(`maintenance.${surface}.description`);

  return (
    <div className={maintenanceHeader()}>
      <h2 className={maintenanceTitle()}>
        <span className={cardTitle()}>{t(`maintenance.${surface}.title`)}</span>
        {descriptionAsTooltip ? <InfoTooltip description={description} /> : null}
      </h2>
      {descriptionAsTooltip ? null : <p className={cardDescription()}>{description}</p>}
    </div>
  );
}
