"use client";

import { DropImportFileStatus } from "@api/__generated__/types";

import { detailsHint, detailsPanel, fileError } from "../styles";
import type { FileDetailsProps } from "../types";
import { ConflictTable } from "./ConflictTable";
import { CopyChoice } from "./CopyChoice";
import { CopyTable } from "./CopyTable";
import { TagTable } from "./TagTable";
import { UseAnywayButton } from "./UseAnywayButton";

export function FileDetails({ id, file, hint }: FileDetailsProps) {
  const collision = file.status === DropImportFileStatus.enum.awaiting_choice ? file.collision : null;
  const conflict = file.status === DropImportFileStatus.enum.pending_match ? file.identity_conflict : null;

  return (
    <div id={id} className={detailsPanel()}>
      <p className={detailsHint()}>{hint}</p>
      {file.error ? <p className={fileError()}>{file.error}</p> : null}
      {collision ? (
        <>
          <CopyTable collision={collision} caption={file.original_name} />
          <CopyChoice file={file} collision={collision} />
        </>
      ) : conflict ? (
        <>
          <ConflictTable conflict={conflict} caption={file.original_name} />
          {conflict.kind === "audio" ? <UseAnywayButton fileId={file.id} conflict={conflict} /> : null}
        </>
      ) : (
        <TagTable file={file} caption={file.original_name} />
      )}
    </div>
  );
}
