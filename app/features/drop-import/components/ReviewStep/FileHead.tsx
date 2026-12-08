"use client";

import { groupInfo, groupTitle } from "@features/unidentified-files/styles";
import { PreviewAudition } from "@components/ui/PreviewButton";
import { formatTrackDuration } from "@utils/formatters";

import { stagedFileClip, standingOf } from "../../helpers";
import { fileMeta } from "../../styles";
import { STAGED_BYTES_GONE } from "./constants";
import { fileMetaParts } from "./helpers";
import { fileHead } from "./styles";
import type { FileHeadProps } from "./types";

export function FileHead({ file }: FileHeadProps) {
  return (
    <div className={fileHead()}>
      <div className={groupInfo()}>
        <span className={groupTitle()} title={file.original_name}>
          {file.original_name}
        </span>
        <span className={fileMeta()}>{fileMetaParts(file).join(" · ")}</span>
      </div>
      {STAGED_BYTES_GONE.has(standingOf(file)) ? null : (
        <PreviewAudition clip={stagedFileClip(file)} idleLabel={formatTrackDuration(file.duration_ms ?? 0)} />
      )}
    </div>
  );
}
