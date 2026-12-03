"use client";

import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AccessibilityControls } from "@components/AccessibilityControls";
import { REPO_ISSUES_URL } from "@utils/version";

import { Pill } from "../../components/Pill";
import { SettingsPageHeader } from "../../components/SettingsPageHeader";
import { SETTINGS_PAGE_BY_ID } from "../../constants";
import { contentRoot, settingsCard } from "../../styles";
import { feedbackLink, feedbackNote } from "./styles";

export function AccessibilitySection() {
  const { t } = useTranslation("settings");
  const page = SETTINGS_PAGE_BY_ID.accessibility;

  return (
    <div className={contentRoot()}>
      <SettingsPageHeader title={t(page.labelKey)} description={t(page.descriptionKey)} />
      <section className={settingsCard()} aria-label={t(page.labelKey)}>
        <AccessibilityControls scope="account" />
      </section>
      <aside className={feedbackNote()} aria-label={t("accessibility.feedback.label")}>
        <Pill tone="muted">{t("accessibility.feedback.label")}</Pill>
        <p>{t("accessibility.feedback.body")}</p>
        <a href={`${REPO_ISSUES_URL}/new`} target="_blank" rel="noopener noreferrer" className={feedbackLink()}>
          {t("accessibility.feedback.link")}
          <ExternalLink className="size-3.5" aria-hidden="true" />
          <span className="sr-only">{t("accessibility.feedback.newTab")}</span>
        </a>
      </aside>
    </div>
  );
}
