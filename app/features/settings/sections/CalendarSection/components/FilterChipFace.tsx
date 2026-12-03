"use client";

import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

import { filterChipBar, filterChipCount, filterChipOff } from "../styles";
import type { FilterChipFaceProps } from "./types";

export function FilterChipFace(props: FilterChipFaceProps) {
  const { t } = useTranslation("follows");

  return (
    <>
      <span className={filterChipBar({ tone: props.state === "on" ? props.tone : "off" })} aria-hidden />
      {props.label}
      {props.state === "on" ? <span className={filterChipCount()}>{props.count}</span> : null}
      {props.state === "off" ? <span className={filterChipOff()}>{t("filters.off")}</span> : null}
      <ChevronDown aria-hidden />
    </>
  );
}
