"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import i18n from "@locale";
import type { ParseKeys } from "i18next";

const UPLOAD_URL = "/api/v1/import/upload";

const UPLOAD_BATCH_PARAM = "batchId";

export const UPLOAD_PART_MAX_BYTES = 90 * 1024 * 1024;

export const DropImportRejectedReason = z.enum([
  "unsupportedType",
  "zipSlip",
  "nestedArchive",
  "batchCap",
  "extractionError",
]);
export type DropImportRejectedReason = z.infer<typeof DropImportRejectedReason>;

const RejectedEntrySchema = z.object({
  name: z.string(),
  reason: DropImportRejectedReason,
});
export type DropImportRejectedEntry = z.infer<typeof RejectedEntrySchema>;

const UploadSuccessSchema = z.object({
  batchId: z.string(),
  totalFiles: z.number(),
  rejected: z.array(RejectedEntrySchema),
});

const UploadErrorSchema = z.object({
  error: z.string(),
  rejected: z.array(RejectedEntrySchema).optional(),
});

export const DropImportUploadErrorCode = z.enum([
  "unsupportedMediaType",
  "tooManyFiles",
  "batchTooLarge",
  "malformedUpload",
  "unexpectedField",
  "noAcceptedFiles",
  "batchNotFound",
  "uploadFailed",
]);
export type DropImportUploadErrorCode = z.infer<typeof DropImportUploadErrorCode>;

const UPLOAD_ERROR_KEYS: Record<DropImportUploadErrorCode, ParseKeys<"mutations">> = {
  unsupportedMediaType: "dropImport.uploadError.unsupportedMediaType",
  tooManyFiles: "dropImport.uploadError.tooManyFiles",
  batchTooLarge: "dropImport.uploadError.batchTooLarge",
  malformedUpload: "dropImport.uploadError.malformedUpload",
  unexpectedField: "dropImport.uploadError.unexpectedField",
  noAcceptedFiles: "dropImport.uploadError.noAcceptedFiles",
  batchNotFound: "dropImport.uploadError.batchNotFound",
  uploadFailed: "dropImport.uploadError.uploadFailed",
};

export type DropImportUploadResult =
  | { ok: true; batchId: string; totalFiles: number; rejected: DropImportRejectedEntry[] }
  | { ok: false; code: DropImportUploadErrorCode; rejected: DropImportRejectedEntry[] };

function normalizeErrorCode(raw: string): DropImportUploadErrorCode {
  const parsed = DropImportUploadErrorCode.safeParse(raw);
  return parsed.success ? parsed.data : DropImportUploadErrorCode.enum.uploadFailed;
}

function parseUploadResponse(status: number, body: string): DropImportUploadResult {
  let json: unknown = null;
  try {
    json = JSON.parse(body);
  } catch {
    return { ok: false, code: DropImportUploadErrorCode.enum.uploadFailed, rejected: [] };
  }

  if (status === 201) {
    const parsed = UploadSuccessSchema.safeParse(json);
    if (parsed.success) return { ok: true, ...parsed.data };
    return { ok: false, code: DropImportUploadErrorCode.enum.uploadFailed, rejected: [] };
  }

  const parsed = UploadErrorSchema.safeParse(json);
  if (parsed.success) {
    return { ok: false, code: normalizeErrorCode(parsed.data.error), rejected: parsed.data.rejected ?? [] };
  }
  return { ok: false, code: DropImportUploadErrorCode.enum.uploadFailed, rejected: [] };
}

export interface DropImportUploadProgress {
  sentBytes: number;
  totalBytes: number;
}

export type DropImportUploadOutcome =
  | DropImportUploadResult
  | { ok: false; code: "cancelled"; rejected: DropImportRejectedEntry[] };

function uploadUrl(batchId: string | null): string {
  return batchId === null ? UPLOAD_URL : `${UPLOAD_URL}?${UPLOAD_BATCH_PARAM}=${encodeURIComponent(batchId)}`;
}

function sendUpload(
  files: File[],
  batchId: string | null,
  onProgress: (progress: DropImportUploadProgress) => void,
  signal: AbortSignal,
  onBodySent: () => void
): Promise<DropImportUploadOutcome> {
  return new Promise((resolve) => {
    const form = new FormData();
    for (const file of files) form.append("files", file, file.name);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", uploadUrl(batchId));
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) onProgress({ sentBytes: event.loaded, totalBytes: event.total });
    };
    xhr.upload.onload = onBodySent;
    xhr.onerror = () => resolve({ ok: false, code: DropImportUploadErrorCode.enum.uploadFailed, rejected: [] });
    xhr.onabort = () => resolve({ ok: false, code: "cancelled", rejected: [] });
    xhr.onload = () => resolve(parseUploadResponse(xhr.status, xhr.responseText));
    signal.addEventListener("abort", () => xhr.abort(), { once: true });

    xhr.send(form);
  });
}

function byteSize(files: File[]): number {
  return files.reduce((sum, file) => sum + file.size, 0);
}

function uploadParts(files: File[]): File[][] {
  const parts: File[][] = [];
  let current: File[] = [];
  let currentBytes = 0;
  for (const file of files) {
    if (current.length > 0 && currentBytes + file.size > UPLOAD_PART_MAX_BYTES) {
      parts.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(file);
    currentBytes += file.size;
  }
  if (current.length > 0) parts.push(current);
  return parts;
}

type StoppedBy = DropImportUploadErrorCode | "cancelled";

interface PartedUpload {
  outcome: DropImportUploadOutcome;
  stopped: { by: StoppedBy; unsentFiles: number } | null;
}

async function sendInParts(
  files: File[],
  batchId: string | null,
  onProgress: (progress: DropImportUploadProgress) => void,
  signal: AbortSignal,
  onPartSent: () => void
): Promise<PartedUpload> {
  const totalBytes = byteSize(files);
  const rejected: DropImportRejectedEntry[] = [];
  let openBatchId = batchId;
  let stored: { batchId: string; totalFiles: number } | null = null;
  let doneBytes = 0;
  let doneFiles = 0;

  for (const part of uploadParts(files)) {
    const result: DropImportUploadOutcome = signal.aborted
      ? { ok: false, code: "cancelled", rejected: [] }
      : await sendUpload(
          part,
          openBatchId,
          (progress) =>
            onProgress({
              sentBytes: doneBytes + Math.round(byteSize(part) * Math.min(progress.sentBytes / progress.totalBytes, 1)),
              totalBytes,
            }),
          signal,
          onPartSent
        );
    doneBytes += byteSize(part);
    rejected.push(...result.rejected);
    if (result.ok) {
      stored = { batchId: result.batchId, totalFiles: result.totalFiles };
      openBatchId = result.batchId;
      doneFiles += part.length;
      continue;
    }
    if (result.code === DropImportUploadErrorCode.enum.noAcceptedFiles) {
      doneFiles += part.length;
      continue;
    }
    if (stored === null) return { outcome: { ...result, rejected }, stopped: null };
    return {
      outcome: { ok: true, ...stored, rejected },
      stopped: { by: result.code, unsentFiles: files.length - doneFiles },
    };
  }

  if (stored === null) {
    return { outcome: { ok: false, code: DropImportUploadErrorCode.enum.noAcceptedFiles, rejected }, stopped: null };
  }
  return { outcome: { ok: true, ...stored, rejected }, stopped: null };
}

export function useDropImportUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<DropImportUploadProgress | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const partSentRef = useRef(false);

  const upload = useCallback(async (files: File[], batchId: string | null = null): Promise<DropImportUploadOutcome> => {
    const controller = new AbortController();
    controllerRef.current = controller;
    partSentRef.current = false;
    setIsUploading(true);
    setProgress(null);
    try {
      const { outcome, stopped } = await sendInParts(files, batchId, setProgress, controller.signal, () => {
        partSentRef.current = true;
      });
      if (stopped !== null && stopped.by !== "cancelled") {
        toast.error(i18n.t(`mutations:${UPLOAD_ERROR_KEYS[stopped.by]}`), {
          description: i18n.t("mutations:dropImport.partNotSent", { count: stopped.unsentFiles }),
        });
      } else if (outcome.ok && stopped === null) {
        toast.success(i18n.t("mutations:dropImport.uploadComplete", { count: outcome.totalFiles }));
      } else if (!outcome.ok && outcome.code !== "cancelled") {
        toast.error(i18n.t(`mutations:${UPLOAD_ERROR_KEYS[outcome.code]}`));
      }
      return outcome;
    } finally {
      controllerRef.current = null;
      setIsUploading(false);
      setProgress(null);
    }
  }, []);

  const cancel = useCallback((): boolean => {
    controllerRef.current?.abort();
    return partSentRef.current;
  }, []);

  return { upload, cancel, isUploading, progress };
}
