import type { ParseKeys } from "i18next";

import type { ImportStep, TrackStatus } from "./types";

export const ACCEPTED_FILE_TYPES = ".jspf,.xspf,.csv";

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export const IMPORT_STEPS: readonly ImportStep[] = ["choose", "check", "done"];

export const STEP_LABEL_KEYS: Record<ImportStep, ParseKeys<"library">> = {
  choose: "jspfImport.modal.steps.choose",
  check: "jspfImport.modal.steps.check",
  done: "jspfImport.modal.steps.done",
};

export const STEP_DESCRIPTION_KEYS: Record<ImportStep, ParseKeys<"library">> = {
  choose: "jspfImport.modal.description.choose",
  check: "jspfImport.modal.description.check",
  done: "jspfImport.modal.description.done",
};

export const TRACK_STATUS_KEYS: Record<TrackStatus, ParseKeys<"library">> = {
  download: "jspfImport.track.download",
  held: "jspfImport.track.held",
  close: "jspfImport.track.close",
  picked: "jspfImport.track.picked",
};
