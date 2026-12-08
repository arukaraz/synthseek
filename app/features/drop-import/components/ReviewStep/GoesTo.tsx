"use client";

import { useTranslation } from "react-i18next";

import { panelPath } from "@features/unidentified-files/styles";

import { destinationParts } from "./helpers";
import type { GoesToProps } from "./types";

export function GoesTo({ destination }: GoesToProps) {
  const { t } = useTranslation("library");

  if (destination === null || destination.libraryLabel === "") return null;

  return <p className={panelPath()}>{t("dropImport.goesTo", { path: destinationParts(destination).join(" / ") })}</p>;
}
