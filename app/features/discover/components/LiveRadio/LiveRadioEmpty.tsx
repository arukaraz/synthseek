"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

import { widgetEmptyLink } from "../styles";
import { LIBRARY_STATIONS_HREF } from "./constants";
import { stationEmpty } from "./styles";

export function LiveRadioEmpty() {
  const { t } = useTranslation("discover");

  return (
    <span className={stationEmpty()}>
      <span>{t("liveRadio.empty")}</span>
      <Link href={LIBRARY_STATIONS_HREF} className={widgetEmptyLink()}>
        {t("liveRadio.add")}
      </Link>
    </span>
  );
}
