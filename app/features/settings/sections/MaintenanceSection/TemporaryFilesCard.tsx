"use client";

import { useTranslation } from "react-i18next";

import { cardDivider, cardSectionHeader, settingsCard } from "../../styles";
import { EmptyFoldersRow } from "./EmptyFoldersRow";
import { LeftoversRow } from "./LeftoversRow";
import { quarantineListHeader } from "./styles";
import { UnfinishedUploadsRow } from "./UnfinishedUploadsRow";

export function TemporaryFilesCard() {
  const { t } = useTranslation("settings");

  return (
    <div className={settingsCard()}>
      <div className={quarantineListHeader()}>
        <span className={cardSectionHeader()}>{t("maintenance.disk.temp.title")}</span>
      </div>
      <UnfinishedUploadsRow />
      <div role="separator" className={cardDivider()} />
      <LeftoversRow />
      <EmptyFoldersRow />
    </div>
  );
}
