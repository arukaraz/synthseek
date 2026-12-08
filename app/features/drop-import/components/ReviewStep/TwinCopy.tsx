"use client";

import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { PreviewAudition } from "@components/ui/PreviewButton";
import { formatTrackDuration } from "@utils/formatters";

import { stagedFileClip } from "../../helpers";
import { fileMeta } from "../../styles";
import { twinCopy, twinCopyAudition, twinCopyLine } from "./styles";
import type { TwinCopyProps } from "./types";

export function TwinCopy({ file, desk, label }: TwinCopyProps) {
  const { t } = useTranslation("library");

  return (
    <div className={twinCopy()}>
      <span className={fileMeta()} title={file.original_name}>
        {t("dropImport.twin.copyLine", { label, name: file.original_name })}
      </span>
      <div className={twinCopyLine()}>
        <div className={twinCopyAudition()}>
          <PreviewAudition clip={stagedFileClip(file)} idleLabel={formatTrackDuration(file.duration_ms ?? 0)} />
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0"
          disabled={desk.busy}
          aria-label={t("dropImport.twin.thisOneAria", { name: file.original_name })}
          onClick={() => desk.keepTwin(file)}
        >
          {t("dropImport.find.pick")}
        </Button>
      </div>
    </div>
  );
}
