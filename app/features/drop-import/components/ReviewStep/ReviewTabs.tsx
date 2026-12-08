"use client";

import { useTranslation } from "react-i18next";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { SegmentTabs } from "@components/ui/SegmentTabs";

import { checkTabs } from "../../styles";
import { tabsRow } from "./styles";
import type { DeskProps, ReviewTab } from "./types";

export function ReviewTabs({ desk }: DeskProps) {
  const { t } = useTranslation("library");
  const { counts, needs } = desk.model;

  return (
    <div className={tabsRow()}>
      <SegmentTabs<ReviewTab>
        items={[
          { value: "identified", label: t("dropImport.tabs.identified"), count: counts.identified + counts.waiting },
          { value: "needs", label: t("dropImport.tabs.needs"), count: needs.length },
        ]}
        value={desk.tab}
        onValueChange={desk.setTab}
        layoutId="drop-import-review-tabs"
        ariaLabel={t("dropImport.tabs.aria")}
        className={checkTabs()}
      />
      <InfoTooltip
        triggerLabel={t("dropImport.tabs.needsInfoTrigger")}
        description={t("dropImport.tabs.needsInfo")}
        side="bottom"
        align="start"
      />
    </div>
  );
}
