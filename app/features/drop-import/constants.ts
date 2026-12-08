import type { ParseKeys } from "i18next";

import type { DropImportFileStatus } from "@api/__generated__/types";
import type { DropImportRejectedReason } from "@hooks/api";

import type { DropImportStep, FileStanding, ReviewPhase } from "./types";

export const MINIMIZED_BATCH_STORAGE_KEY = "synthseek.dropImport.minimizedBatch";

export const STORED_BATCH_ID_MAX_LENGTH = 128;

export const STAGED_FILE_PATH_PREFIX = "/api/v1/import/files/";

export const STAGED_AUDIO_PATH_SUFFIX = "/audio";

export const STAGED_CLIP_KEY_PREFIX = "staged:";

export const ACCEPTED_UPLOAD_EXTENSIONS = ".mp3,.flac,.m4a,.ogg,.wav,.opus,.aac,.wma,.zip";

export const MOSAIC_TILES = 4;

export const DROP_IMPORT_STEPS: readonly DropImportStep[] = ["upload", "check", "done"];

export const STEP_LABEL_KEYS: Record<DropImportStep, ParseKeys<"library">> = {
  upload: "dropImport.modal.steps.upload",
  check: "dropImport.modal.steps.check",
  done: "dropImport.modal.steps.done",
};

export const PHASE_DESCRIPTION_KEYS: Record<ReviewPhase, ParseKeys<"library">> = {
  reading: "dropImport.modal.description.reading",
  review: "dropImport.modal.description.review",
  adding: "dropImport.modal.description.adding",
};

export const STANDING_OF_STATUS: Record<DropImportFileStatus, FileStanding> = {
  received: "waiting",
  identified: "waiting",
  ready: "ready",
  confirmed: "adding",
  importing: "adding",
  imported: "added",
  already_in_library: "have",
  pending_match: "needs",
  awaiting_choice: "needs",
  discarded: "out",
  failed: "failed",
};

export const REJECTED_REASON_KEYS: Record<DropImportRejectedReason, ParseKeys<"library">> = {
  unsupportedType: "dropImport.rejected.reason.unsupportedType",
  zipSlip: "dropImport.rejected.reason.zipSlip",
  nestedArchive: "dropImport.rejected.reason.nestedArchive",
  batchCap: "dropImport.rejected.reason.batchCap",
  extractionError: "dropImport.rejected.reason.extractionError",
};
