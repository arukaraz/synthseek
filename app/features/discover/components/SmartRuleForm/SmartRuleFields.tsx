"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { useWidgetWorkshop } from "../../hooks/useWidgetWorkshop";
import { QuerySection } from "../WidgetWorkshop/QuerySection";
import { RefreshPicker } from "../WidgetWorkshop/RefreshPicker";
import { section, sectionHead, sectionNumber, sectionTitle } from "../WidgetWorkshop/styles";
import type { SmartRuleFieldsProps } from "./types";

export function SmartRuleFields({ initial, context, note, onChange }: SmartRuleFieldsProps) {
  const { t } = useTranslation("widgets");
  const workshop = useWidgetWorkshop({ draft: initial, widgetId: null, purpose: "rule" }, context);
  const { draft, setPlaylist } = workshop;

  useEffect(() => onChange(draft), [draft, onChange]);

  return (
    <>
      <QuerySection
        workshop={workshop}
        context={context}
        preview={undefined}
        heading={t("playlist.rule")}
        note={note}
      />
      {draft.playlist ? (
        <section className={section()}>
          <div className={sectionHead()}>
            <span className={sectionNumber()}>2</span>
            <h3 className={sectionTitle()}>{t("playlist.refresh")}</h3>
          </div>
          <RefreshPicker value={draft.playlist.refresh} onChange={setPlaylist} />
        </section>
      ) : null}
    </>
  );
}
