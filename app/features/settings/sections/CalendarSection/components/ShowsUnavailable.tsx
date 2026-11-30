"use client";

import { Ticket } from "lucide-react";
import { useTranslation } from "react-i18next";

import { HashLink } from "@components/HashLink";
import { useAuthContext } from "@modules/providers/AuthProvider";

import { SHOWS_SETTINGS_HREF } from "../constants";
import { showsNotice, showsNoticeCopy, showsNoticeTitle, textButton } from "../styles";

export function ShowsUnavailable() {
  const { t } = useTranslation("follows");
  const { isAdmin } = useAuthContext();

  return (
    <div className={showsNotice()}>
      <Ticket aria-hidden />
      <p className={showsNoticeCopy()}>
        <span className={showsNoticeTitle()}>{t("shows.notSetUp")}</span> {t("shows.notSetUpWho")}
      </p>
      {isAdmin ? (
        <HashLink href={SHOWS_SETTINGS_HREF} className={textButton()}>
          {t("shows.openSettings")}
        </HashLink>
      ) : null}
    </div>
  );
}
