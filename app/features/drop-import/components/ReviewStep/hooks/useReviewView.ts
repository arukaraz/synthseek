"use client";

import { useMemo, useState } from "react";

import { reviewPhase } from "../../../helpers";
import type { DropImportBatchWithFiles } from "../../../types";
import { MULTI_KEY } from "../constants";
import { buildReviewModel, reviewShown } from "../helpers";
import type { NeedFilter, ResultFilter, ReviewTab, ReviewView, TabMode } from "../types";

export function useReviewView(batch: DropImportBatchWithFiles, trusted: boolean): ReviewView {
  const [tabMode, setTabMode] = useState<TabMode>({ kind: "auto" });
  const [selected, setSelected] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);
  const [query, setQuery] = useState("");
  const [needFilter, setNeedFilterState] = useState<NeedFilter>("all");
  const [resultFilter, setResultFilterState] = useState<ResultFilter>("all");
  const [checkedIds, setCheckedIds] = useState<readonly string[]>([]);
  const [multiIds, setMultiIds] = useState<readonly string[]>([]);
  const [findingId, setFindingId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const phase = reviewPhase(batch);
  const model = useMemo(() => buildReviewModel(batch.files, trusted), [batch.files, trusted]);
  const shown = reviewShown(model, phase, {
    tabMode,
    selected,
    pinned,
    query,
    needFilter,
    resultFilter,
    checkedIds,
    multiIds,
  });

  const choose = (key: string, open: boolean) => {
    setSelected(key);
    setPinned(true);
    setFindingId(null);
    setMultiIds([]);
    setDetailOpen(open);
  };

  return {
    ...shown,
    batch,
    phase,
    trusted,
    model,
    query,
    setQuery,
    setTab: (tab: ReviewTab) => {
      setTabMode({ kind: "fixed", tab });
      setSelected(null);
      setPinned(false);
      setCheckedIds([]);
      setMultiIds([]);
      setFindingId(null);
      setDetailOpen(false);
    },
    setNeedFilter: (filter: NeedFilter) => {
      setNeedFilterState(filter);
      setPinned(false);
      setCheckedIds([]);
    },
    setResultFilter: (filter: ResultFilter) => {
      setResultFilterState(filter);
      setPinned(false);
      setCheckedIds([]);
    },
    select: (key: string) => choose(key, true),
    step: (key: string) => choose(key, false),
    follow: (key: string) => {
      setTabMode({ kind: "follow" });
      choose(key, false);
    },
    reveal: (key: string) => {
      setTabMode({ kind: "follow" });
      choose(key, true);
    },
    stay: () => {
      if (shown.tab === "needs") setTabMode({ kind: "auto" });
      setPinned(false);
      setDetailOpen(false);
    },
    toggleChecked: (fileId: string) => {
      setCheckedIds((ids) => (ids.includes(fileId) ? ids.filter((id) => id !== fileId) : [...ids, fileId]));
      setMultiIds([]);
    },
    clearChecked: () => setCheckedIds([]),
    showMulti: (fileIds: readonly string[]) => {
      setMultiIds(fileIds);
      setCheckedIds([]);
      setSelected(MULTI_KEY);
      setPinned(true);
      setTabMode({ kind: "fixed", tab: "identified" });
      setFindingId(null);
      setDetailOpen(true);
    },
    findingId: findingId !== null && findingId === shown.selection ? findingId : null,
    setFindingId,
    detailOpen,
    closeDetail: () => setDetailOpen(false),
  };
}
