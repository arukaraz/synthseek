import type { MusicTrack } from "@api/__generated__/types";
import { useImportCommit } from "@hooks/api/mutations/portability/useImportCommit";
import { useImportPreview } from "@hooks/api/mutations/portability/useImportPreview";
import { buildDockItems, deriveTerminalStatus, seedDockJob, setDockJobStatus } from "@hooks/api/subscriptions";
import { useCallback, useEffect, useState } from "react";

import {
  buildPicks,
  buildSelectionArray,
  generateJobId,
  importCounts,
  startingSelection,
  trackEntries,
  trackKey,
} from "../helpers";
import type { CommitImportReport, ImportCounts, ImportFlow, ImportFormat, ImportStep, PickedTrack } from "../types";

interface LoadedSource {
  content: string;
  format: ImportFormat;
  filename: string;
}

export function useJspfImportFlow(): ImportFlow {
  const [step, setStep] = useState<ImportStep>("choose");
  const [source, setSource] = useState<LoadedSource | null>(null);
  const [jobId, setJobId] = useState<string>("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [picks, setPicks] = useState<Map<string, PickedTrack>>(new Map());
  const [report, setReport] = useState<CommitImportReport | null>(null);
  const [committed, setCommitted] = useState<ImportCounts | null>(null);
  const preview = useImportPreview();
  const commit = useImportCommit();

  useEffect(() => {
    if (preview.data) setSelected(startingSelection(preview.data));
  }, [preview.data]);

  const loadPayload = useCallback(
    (content: string, format: ImportFormat, filename: string) => {
      const id = generateJobId();
      setSource({ content, format, filename });
      setJobId(id);
      setPicks(new Map());
      setStep("check");
      preview.mutate({ content, format, filename, jobId: id });
    },
    [preview]
  );

  const toggleTrack = useCallback((collection: number, track: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      const key = trackKey(collection, track);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const pickTrack = useCallback((collection: number, track: number, song: MusicTrack) => {
    const key = trackKey(collection, track);
    setPicks((prev) => new Map(prev).set(key, { collection, track, song }));
    setSelected((prev) => new Set(prev).add(key));
  }, []);

  const confirm = useCallback(() => {
    const data = preview.data;
    if (!source || !data) return;
    const entries = trackEntries(data, picks);

    seedDockJob({
      id: jobId,
      kind: "file-import",
      items: buildDockItems(
        data.collections.map((collection, index) => ({ key: String(index), name: collection.name }))
      ),
      status: "running",
    });

    commit.mutate(
      { ...source, jobId, selection: buildSelectionArray(data, selected), picks: buildPicks(picks, selected) },
      {
        onSuccess: (result) => {
          setDockJobStatus(jobId, deriveTerminalStatus(result.imported, result.failed));
          const landed = new Set(result.collections.map((collection) => collection.index));
          setCommitted(
            importCounts(
              entries.filter((entry) => landed.has(entry.collection)),
              selected
            )
          );
          setReport(result);
          setStep("done");
        },
        onError: () => setDockJobStatus(jobId, "failed"),
      }
    );
  }, [commit, source, jobId, preview.data, selected, picks]);

  const back = useCallback(() => {
    preview.reset();
    commit.reset();
    setStep("choose");
  }, [preview, commit]);

  const reset = useCallback(() => {
    preview.reset();
    commit.reset();
    setSource(null);
    setJobId("");
    setSelected(new Set());
    setPicks(new Map());
    setReport(null);
    setCommitted(null);
    setStep("choose");
  }, [preview, commit]);

  return {
    step,
    jobId,
    preview: preview.data,
    isPreviewing: preview.isPending,
    isCommitting: commit.isPending,
    errorMessage: preview.error?.message ?? null,
    selected,
    picks,
    report,
    committed,
    toggleTrack,
    pickTrack,
    loadPayload,
    confirm,
    back,
    reset,
  };
}
