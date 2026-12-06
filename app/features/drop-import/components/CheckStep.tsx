"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { DropImportFileStatus } from "@api/__generated__/types";
import type { FilterSortFilterOption } from "@components/ui/FilterSortDropdown";
import { InfoTooltip } from "@components/ui/InfoTooltip";
import { SegmentTabs, type SegmentTabItem } from "@components/ui/SegmentTabs";
import { useMatchDropImportFile } from "@hooks/api";
import { foldText } from "@utils/search";
import { isDropImportBatchInFlight } from "@utils/status-helpers";

import { FILE_STATUS_KEYS, NEEDS_REASON_KEYS, NEEDS_REASONS } from "../constants";
import {
  matchesFileQuery,
  needsHelp,
  needsReason,
  resultStatuses,
  sameResult,
  settledCount,
  tally,
  toggledId,
} from "../helpers";
import {
  checkTabs,
  fileList,
  needsBox,
  progressCount,
  progressHead,
  progressTitle,
  progressTitleGroup,
  tabEmpty,
} from "../styles";
import type { CheckStepProps, CheckTab, IdentifiedFilter, NeedsFilter } from "../types";
import { BatchProgress } from "./BatchProgress";
import { CheckToolbar } from "./CheckToolbar";
import { FileStatusRow } from "./FileStatusRow";
import { NeedsHelpRow } from "./NeedsHelpRow";
import { RejectedFilesList } from "./RejectedFilesList";

export function CheckStep({ batch, rejected }: CheckStepProps) {
  const { t } = useTranslation("library");
  const [chosenTab, setChosenTab] = useState<CheckTab | null>(null);
  const [query, setQuery] = useState("");
  const [needsFilter, setNeedsFilter] = useState<NeedsFilter>("all");
  const [identifiedFilter, setIdentifiedFilter] = useState<IdentifiedFilter>("all");
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
  const [searchingId, setSearchingId] = useState<string | null>(null);
  const match = useMatchDropImportFile();
  const pick = (fileId: string, externalId: string) =>
    void match.mutateAsync({ fileId, externalId }).then(
      (result) => {
        setSearchingId((current) => (current === fileId ? null : current));
        if (result.status === DropImportFileStatus.enum.pending_match) {
          setOpenIds((ids) => new Set(ids).add(fileId));
        }
      },
      () => undefined
    );
  const running = isDropImportBatchInFlight(batch.status);
  const waiting = batch.files.filter(needsHelp);
  const others = batch.files.filter((file) => !needsHelp(file));
  const tab = chosenTab ?? (waiting.length > 0 ? "needs" : "identified");
  const tabs: SegmentTabItem<CheckTab>[] = [
    { value: "identified", label: t("dropImport.check.tabs.identified"), count: others.length },
    { value: "needs", label: t("dropImport.check.tabs.needs"), count: waiting.length },
  ];
  const foldedQuery = foldText(query);
  const reasonCounts = tally(waiting.map(needsReason));
  const resultCount = (status: DropImportFileStatus) => others.filter((file) => sameResult(file.status, status)).length;
  const allLabel = t("dropImport.check.filter.all");
  const needsOptions: FilterSortFilterOption<NeedsFilter>[] = [
    { value: "all", label: allLabel, count: waiting.length },
    ...NEEDS_REASONS.map((reason) => ({
      value: reason,
      label: t(NEEDS_REASON_KEYS[reason]),
      count: reasonCounts.get(reason) ?? 0,
    })),
  ];
  const identifiedOptions: FilterSortFilterOption<IdentifiedFilter>[] = [
    { value: "all", label: allLabel, count: others.length },
    ...resultStatuses()
      .filter((status) => resultCount(status) > 0 || status === identifiedFilter)
      .map((status) => ({ value: status, label: t(FILE_STATUS_KEYS[status]), count: resultCount(status) })),
  ];
  const shownWaiting = waiting.filter(
    (file) => (needsFilter === "all" || needsReason(file) === needsFilter) && matchesFileQuery(file, foldedQuery)
  );
  const shownOthers = others.filter(
    (file) =>
      (identifiedFilter === "all" || sameResult(file.status, identifiedFilter)) && matchesFileQuery(file, foldedQuery)
  );

  return (
    <>
      <RejectedFilesList entries={rejected} />

      <div className="flex flex-col gap-2">
        <div className={progressHead()}>
          {running ? (
            <span className={progressTitle()}>{t("dropImport.check.adding")}</span>
          ) : (
            <span className={progressTitleGroup()}>
              <span className={progressTitle()}>{t("dropImport.check.needs", { count: waiting.length })}</span>
              <InfoTooltip
                title={t("dropImport.check.needsInfo.title")}
                description={t("dropImport.check.needsInfo.action")}
                points={[
                  t("dropImport.check.needsInfo.unknown"),
                  t("dropImport.check.needsInfo.conflict"),
                  t("dropImport.check.needsInfo.copy"),
                ]}
                triggerLabel={t("dropImport.check.needsInfo.trigger")}
                side="bottom"
                align="start"
              />
            </span>
          )}
          <span className={progressCount()}>
            {t("dropImport.check.count", { done: settledCount(batch), total: batch.total_files })}
          </span>
        </div>
        <BatchProgress batch={batch} />
      </div>

      <SegmentTabs
        items={tabs}
        value={tab}
        onValueChange={setChosenTab}
        layoutId="drop-import-check-tabs"
        ariaLabel={t("dropImport.check.tabs.aria")}
        className={checkTabs()}
      />

      {tab === "needs" ? (
        waiting.length > 0 ? (
          <>
            <CheckToolbar
              query={query}
              onQueryChange={setQuery}
              filter={needsFilter}
              onFilterChange={setNeedsFilter}
              filterLabel={t("dropImport.check.filter.reason")}
              options={needsOptions}
            />
            {shownWaiting.length > 0 ? (
              <section aria-label={t("dropImport.check.tabs.needs")} className={needsBox()}>
                {shownWaiting.map((file, index) => (
                  <NeedsHelpRow
                    key={file.id}
                    file={file}
                    divided={index > 0}
                    expanded={openIds.has(file.id)}
                    onToggle={() => setOpenIds((ids) => toggledId(ids, file.id))}
                    searching={searchingId === file.id}
                    onSearchingChange={(open) => setSearchingId(open ? file.id : null)}
                    picking={match.isPending && match.variables?.fileId === file.id}
                    onPick={(externalId) => pick(file.id, externalId)}
                  />
                ))}
              </section>
            ) : (
              <p className={tabEmpty()}>{t("dropImport.check.filter.noMatches")}</p>
            )}
          </>
        ) : (
          <p className={tabEmpty()}>{t("dropImport.check.tabs.noneNeeds")}</p>
        )
      ) : others.length > 0 ? (
        <>
          <CheckToolbar
            query={query}
            onQueryChange={setQuery}
            filter={identifiedFilter}
            onFilterChange={setIdentifiedFilter}
            filterLabel={t("dropImport.check.filter.result")}
            options={identifiedOptions}
          />
          {shownOthers.length > 0 ? (
            <ul className={fileList()} aria-label={t("dropImport.check.tabs.identified")}>
              {shownOthers.map((file) => (
                <FileStatusRow key={file.id} file={file} />
              ))}
            </ul>
          ) : (
            <p className={tabEmpty()}>{t("dropImport.check.filter.noMatches")}</p>
          )}
        </>
      ) : (
        <p className={tabEmpty()}>{t("dropImport.check.tabs.noneIdentified")}</p>
      )}
    </>
  );
}
