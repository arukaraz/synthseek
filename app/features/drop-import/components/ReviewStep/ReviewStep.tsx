"use client";

import { useTranslation } from "react-i18next";

import { useAuthContext } from "@modules/providers/AuthProvider";
import { canCustomizeRequestsFE } from "@utils/authorization";

import { DetailPane } from "./DetailPane";
import { needFilterOptions, resultFilterOptions } from "./helpers";
import { useReviewSteps } from "./hooks/useReviewSteps";
import { useReviewView } from "./hooks/useReviewView";
import { ProgressStrip } from "./ProgressStrip/ProgressStrip";
import { ReviewFooter } from "./ReviewFooter";
import { ReviewList } from "./ReviewList";
import { ReviewTabs } from "./ReviewTabs";
import { ReviewToolbar } from "./ReviewToolbar";
import { paneList, panes } from "./styles";
import type { NeedFilter, ResultFilter, ReviewStepProps } from "./types";

export function ReviewStep({ batch, rejected, uploader, onRejected, onAdd, onForward, onClose }: ReviewStepProps) {
  const { t } = useTranslation("library");
  const { currentUser } = useAuthContext();
  const view = useReviewView(batch, canCustomizeRequestsFE(currentUser));
  const steps = useReviewSteps({ view, uploader, onRejected });
  const desk = { ...view, ...steps };
  const showDetail = desk.detailOpen && desk.selection !== null;

  return (
    <>
      <ProgressStrip counts={desk.model.counts} phase={desk.phase} rejected={rejected} hiddenOnPhone={showDetail} />
      <div className={panes()}>
        <div className={paneList({ hiddenOnPhone: showDetail })}>
          <ReviewTabs desk={desk} />
          {desk.tab === "needs" ? (
            <ReviewToolbar<NeedFilter>
              query={desk.query}
              onQueryChange={desk.setQuery}
              filter={desk.needFilter}
              onFilterChange={desk.setNeedFilter}
              filterLabel={t("dropImport.toolbar.reason")}
              options={needFilterOptions(desk.model, desk.needFilter, t)}
            />
          ) : (
            <ReviewToolbar<ResultFilter>
              query={desk.query}
              onQueryChange={desk.setQuery}
              filter={desk.resultFilter}
              onFilterChange={desk.setResultFilter}
              filterLabel={t("dropImport.toolbar.result")}
              options={resultFilterOptions(desk.model.counts, desk.resultFilter, t)}
            />
          )}
          <ReviewList desk={desk} />
        </div>
        <DetailPane desk={desk} hiddenOnPhone={!showDetail} />
      </div>
      <ReviewFooter desk={desk} onAdd={onAdd} onForward={onForward} onClose={onClose} />
    </>
  );
}
