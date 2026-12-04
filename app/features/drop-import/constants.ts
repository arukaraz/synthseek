import type { ParseKeys } from "i18next";

import { DropImportFileStatus } from "@api/__generated__/types";
import type { DropImportRejectedReason } from "@hooks/api";

import type { StatusChipTone } from "./styles";
import type { DropImportStep } from "./types";

export const ACCEPTED_UPLOAD_EXTENSIONS = ".mp3,.flac,.m4a,.ogg,.wav,.opus,.aac,.wma,.zip";

export const MOSAIC_TILES = 4;

export const DROP_IMPORT_STEPS: readonly DropImportStep[] = ["upload", "check", "done"];

export const STEP_LABEL_KEYS: Record<DropImportStep, ParseKeys<"library">> = {
  upload: "dropImport.modal.steps.upload",
  check: "dropImport.modal.steps.check",
  done: "dropImport.modal.steps.done",
};

export const STEP_DESCRIPTION_KEYS: Record<DropImportStep, ParseKeys<"library">> = {
  upload: "dropImport.modal.description.upload",
  check: "dropImport.modal.description.check",
  done: "dropImport.modal.description.done",
};

export const NEEDS_HELP_STATUSES: ReadonlySet<DropImportFileStatus> = new Set([
  DropImportFileStatus.enum.pending_match,
  DropImportFileStatus.enum.awaiting_choice,
]);

export const FILE_STATUS_KEYS: Record<DropImportFileStatus, ParseKeys<"library">> = {
  received: "dropImport.fileStatus.received",
  identified: "dropImport.fileStatus.identified",
  importing: "dropImport.fileStatus.importing",
  imported: "dropImport.fileStatus.imported",
  already_in_library: "dropImport.fileStatus.already_in_library",
  pending_match: "dropImport.fileStatus.pending_match",
  awaiting_choice: "dropImport.fileStatus.awaiting_choice",
  discarded: "dropImport.fileStatus.discarded",
  failed: "dropImport.fileStatus.failed",
};

export const FILE_STATUS_TONES: Record<DropImportFileStatus, StatusChipTone> = {
  received: "neutral",
  identified: "active",
  importing: "active",
  imported: "success",
  already_in_library: "info",
  pending_match: "warning",
  awaiting_choice: "warning",
  discarded: "neutral",
  failed: "danger",
};

export const REJECTED_REASON_KEYS: Record<DropImportRejectedReason, ParseKeys<"library">> = {
  unsupportedType: "dropImport.rejected.reason.unsupportedType",
  zipSlip: "dropImport.rejected.reason.zipSlip",
  nestedArchive: "dropImport.rejected.reason.nestedArchive",
  batchCap: "dropImport.rejected.reason.batchCap",
  extractionError: "dropImport.rejected.reason.extractionError",
};
