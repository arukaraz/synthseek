"use client";

import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { ProgressBar } from "@components/ui/ProgressBar";

import { ACCEPTED_UPLOAD_EXTENSIONS } from "../constants";
import { uploadProgressView } from "../helpers";
import { dropzone, dropzoneHint, dropzoneTitle, progressLabel, progressNotice, progressWrap } from "../styles";
import type { UploadPanelProps } from "../types";

export function UploadPanel({ uploader, onResult }: UploadPanelProps) {
  const { t } = useTranslation("library");
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const { upload, isUploading, progress } = uploader;

  const handleFiles = async (files: File[]) => {
    if (files.length === 0 || isUploading) return;
    const result = await upload(files);
    onResult(result);
  };

  const view = uploadProgressView(progress);

  return (
    <div className="flex flex-col gap-2">
      <div
        className={dropzone({ active: dragActive })}
        role="button"
        tabIndex={0}
        aria-label={t("dropImport.upload.aria")}
        data-loading={isUploading}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          void handleFiles(Array.from(e.dataTransfer.files));
        }}
      >
        <Upload className="text-fg/40 size-6" />
        <span className={dropzoneTitle()}>
          {t(dragActive ? "dropImport.upload.dropActive" : "dropImport.upload.dropTitle")}
        </span>
        <span className={dropzoneHint()}>{t("dropImport.upload.dropHint")}</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_UPLOAD_EXTENSIONS}
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            void handleFiles(files);
          }}
        />
      </div>

      {isUploading ? (
        <div className={progressWrap()}>
          <ProgressBar progress={view.ratio * 100} isActive />
          <span className={progressLabel()} role="status">
            {view.started
              ? t("dropImport.upload.uploadingBytes", { sent: view.sent, total: view.total, percent: view.percent })
              : t("dropImport.upload.preparing")}
          </span>
          <span className={progressNotice()}>{t("dropImport.upload.keepTabOpen")}</span>
        </div>
      ) : null}
    </div>
  );
}
