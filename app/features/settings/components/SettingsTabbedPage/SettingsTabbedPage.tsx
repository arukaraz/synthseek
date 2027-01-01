"use client";

import { useTranslation } from "react-i18next";

import { useMaintenanceCounts } from "@hooks/api/queries/useMaintenanceCounts";
import { useAuthContext } from "@modules/providers/AuthProvider";

import { SETTINGS_PAGE_BY_ID, SETTINGS_TABS } from "../../constants";
import { usePresetAttention } from "../../hooks/usePresetAttention";
import { contentRoot } from "../../styles";
import type { SettingsTab } from "../../types";
import { SettingsPageHeader } from "../SettingsPageHeader";
import { SettingsTabs } from "../SettingsTabs";
import type { SettingsTabbedPageProps } from "./types";

export function SettingsTabbedPage({ pageId, children }: SettingsTabbedPageProps) {
  const { t } = useTranslation("settings");
  const { isAdmin } = useAuthContext();
  const counts = useMaintenanceCounts(isAdmin && pageId === "maintenance");
  const presetAttention = usePresetAttention();
  const page = SETTINGS_PAGE_BY_ID[pageId];
  const title = t(page.labelKey);

  const tabAttention = (tab: SettingsTab) => {
    if (tab.attentionKey) return (counts.data?.[tab.attentionKey] ?? 0) > 0;
    return tab.presetAttention ? presetAttention[tab.presetAttention] : undefined;
  };

  const items = SETTINGS_TABS[pageId].map((tab) => ({
    href: tab.href,
    label: t(tab.labelKey),
    icon: tab.icon,
    count: tab.countKey ? counts.data?.[tab.countKey] : undefined,
    attention: tabAttention(tab),
  }));

  return (
    <div className={contentRoot()}>
      <SettingsPageHeader title={title} description={t(page.descriptionKey)} />
      <SettingsTabs items={items} ariaLabel={title} />
      {children}
    </div>
  );
}
