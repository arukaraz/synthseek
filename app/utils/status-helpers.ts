import {
  ACTIVE_STATUSES,
  DropImportBatchStatus,
  FailureReason,
  ReimportableFailureReason,
  RequestStatus,
  UNRESOLVED_STATUSES,
} from "@api/__generated__/types";

export function isProcessingStatus(status: RequestStatus): boolean {
  return (ACTIVE_STATUSES as readonly RequestStatus[]).includes(status);
}

export function isCancellableStatus(status: RequestStatus): boolean {
  return isProcessingStatus(status) || status === RequestStatus.enum.pending_import_review;
}

export function isSpinningStatus(status: RequestStatus): boolean {
  return isProcessingStatus(status) && status !== RequestStatus.enum.queued;
}

export function isRetryableStatus(status: RequestStatus): boolean {
  return (UNRESOLVED_STATUSES as readonly RequestStatus[]).includes(status);
}

export function isRequestedStatus(status: RequestStatus | null): boolean {
  return status !== null && !isRetryableStatus(status);
}

const DROP_IMPORT_BATCH_STANDING: Record<DropImportBatchStatus, "working" | "review" | "settled"> = {
  [DropImportBatchStatus.enum.queued]: "working",
  [DropImportBatchStatus.enum.processing]: "working",
  [DropImportBatchStatus.enum.review]: "review",
  [DropImportBatchStatus.enum.completed]: "settled",
  [DropImportBatchStatus.enum.partial]: "settled",
  [DropImportBatchStatus.enum.failed]: "settled",
};

export function isDropImportBatchInFlight(status: DropImportBatchStatus): boolean {
  const standing = DROP_IMPORT_BATCH_STANDING[status];
  return standing !== "review" && standing !== "settled";
}

export function isDropImportBatchSettled(status: DropImportBatchStatus): boolean {
  return DROP_IMPORT_BATCH_STANDING[status] === "settled";
}

export function isReimportableFailure(
  reason: FailureReason | null | undefined,
  downloadedFile: string | null | undefined
): boolean {
  return ReimportableFailureReason.safeParse(reason).success && !!downloadedFile;
}
