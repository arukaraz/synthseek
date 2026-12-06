"use client";

import { useEffect, useState } from "react";

import { useDropImportBatch } from "@hooks/api";
import {
  clearDockJobOpenRequest,
  dropImportDockJobId,
  forgetDockJobDismissal,
  isDockJobDismissed,
  putDropImportDockJob,
  removeDockJob,
  useDockJobOpenRequest,
  useDockJobs,
} from "@hooks/api/subscriptions";

import { DropImportModal } from "./DropImportModal";
import { isMissingBatchError } from "./helpers";
import { useMinimizedDropImport } from "./hooks/useMinimizedDropImport";

export function DropImportDockHost() {
  const [batchId, setBatchId] = useMinimizedDropImport();
  const [open, setOpen] = useState(false);
  const batch = useDropImportBatch(batchId);
  const openRequest = useDockJobOpenRequest();
  const jobs = useDockJobs();
  const jobId = batchId === null ? null : dropImportDockJobId(batchId);

  useEffect(() => {
    if (jobId === null || openRequest !== jobId) return;
    clearDockJobOpenRequest();
    setOpen(true);
  }, [openRequest, jobId]);

  useEffect(() => {
    if (jobId === null) return;
    if (open) {
      removeDockJob(jobId);
      return;
    }
    if (batch.data) putDropImportDockJob(batch.data);
  }, [jobId, open, batch.data]);

  useEffect(() => {
    if (jobId === null) return;
    return () => removeDockJob(jobId);
  }, [jobId]);

  useEffect(() => {
    if (jobId === null || !isDockJobDismissed(jobId)) return;
    forgetDockJobDismissal(jobId);
    setBatchId(null);
  }, [jobs, jobId, setBatchId]);

  useEffect(() => {
    if (isMissingBatchError(batch.error)) setBatchId(null);
  }, [batch.error, setBatchId]);

  return <DropImportModal open={open} onOpenChange={setOpen} initialBatchId={batchId} />;
}
