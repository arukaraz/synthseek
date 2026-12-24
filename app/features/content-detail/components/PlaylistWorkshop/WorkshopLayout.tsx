"use client";

import { SegmentTabs } from "@components/ui/SegmentTabs";
import { useMediaQuery } from "@hooks/ui/useMediaQuery";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { WORKSHOP_COLUMNS_QUERY, WORKSHOP_DETAILS_TAB, WORKSHOP_TABS_LAYOUT_ID } from "./constants";
import { workshopBody, workshopError, workshopLoading, workshopPane, workshopScroll, workshopTabs } from "./styles";
import type { WorkshopLayoutProps, WorkshopTab } from "./types";

export function WorkshopLayout({
  header,
  details,
  main,
  side,
  initialTab,
  failed = false,
  requestedTab = null,
}: WorkshopLayoutProps) {
  const { t } = useTranslation("contentDetail");
  const columns = useMediaQuery(WORKSHOP_COLUMNS_QUERY, true);
  const [tab, setTab] = useState<WorkshopTab>(initialTab);
  const [seenRequest, setSeenRequest] = useState(requestedTab);

  if (requestedTab !== seenRequest) {
    setSeenRequest(requestedTab);
    if (requestedTab !== null) setTab(requestedTab);
  }
  const tabs = [main, side, { tab: WORKSHOP_DETAILS_TAB, content: null, count: undefined } as const].filter(
    (pane) => pane !== null
  );
  const shown = tabs.some((pane) => pane.tab === tab) ? tab : (main?.tab ?? WORKSHOP_DETAILS_TAB);

  const detailsPane = details ? (
    <aside className={workshopPane({ role: "details" })}>
      <div className={workshopScroll()}>{details}</div>
    </aside>
  ) : null;
  const mainPane = main ? <section className={workshopPane({ role: "tracks" })}>{main.content}</section> : null;
  const sidePane = side ? <aside className={workshopPane({ role: "suggested" })}>{side.content}</aside> : null;

  return (
    <>
      {header}

      {failed ? (
        <p className={workshopError()}>{t("loadFailed")}</p>
      ) : !details ? (
        <div className={workshopLoading()} />
      ) : columns ? (
        <div className={workshopBody()}>
          {detailsPane}
          {mainPane}
          {sidePane}
        </div>
      ) : (
        <>
          <SegmentTabs
            className={workshopTabs()}
            items={tabs.map((pane) => ({
              value: pane.tab,
              label: t(`workshop.tabs.${pane.tab}`),
              count: pane.count,
            }))}
            value={shown}
            onValueChange={setTab}
            layoutId={WORKSHOP_TABS_LAYOUT_ID}
            ariaLabel={t("workshop.tabs.label")}
          />
          <div className={workshopBody()}>
            {shown === main?.tab ? mainPane : shown === side?.tab ? sidePane : detailsPane}
          </div>
        </>
      )}
    </>
  );
}
