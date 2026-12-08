import type { DropImportBatchStatus, DropImportFileStatus } from "@api/__generated__/types";

import { DROP_IMPORT_DOCK_PREFIX } from "./constants";
import { putDockJob } from "./store";
import type { DockItemState, DockJobStatus } from "./types";

const FILE_ITEM_STATE: Record<DropImportFileStatus, DockItemState> = {
  received: "pending",
  identified: "pending",
  ready: "ready",
  confirmed: "importing",
  importing: "importing",
  imported: "done",
  already_in_library: "skipped",
  discarded: "done",
  pending_match: "waiting",
  awaiting_choice: "waiting",
  failed: "failed",
};

const BATCH_JOB_STATUS: Record<DropImportBatchStatus, DockJobStatus> = {
  queued: "running",
  processing: "running",
  review: "partial",
  completed: "complete",
  partial: "partial",
  failed: "failed",
};

export interface DropImportDockBatch {
  id: string;
  status: DropImportBatchStatus;
  files: ReadonlyArray<{ id: string; original_name: string; status: DropImportFileStatus }>;
}

export function dropImportDockJobId(batchId: string): string {
  return `${DROP_IMPORT_DOCK_PREFIX}${batchId}`;
}

export function putDropImportDockJob(batch: DropImportDockBatch): void {
  putDockJob({
    id: dropImportDockJobId(batch.id),
    kind: "drop-import",
    items: batch.files.map((file) => ({ key: file.id, name: file.original_name, state: FILE_ITEM_STATE[file.status] })),
    status: BATCH_JOB_STATUS[batch.status],
  });
}
