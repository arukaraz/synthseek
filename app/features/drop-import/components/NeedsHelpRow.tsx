"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { DropImportFileStatus } from "@api/__generated__/types";
import { CatalogTrackPicker } from "@components/CatalogTrackPicker";
import { Button } from "@components/ui/Button";
import { IconButton } from "@components/ui/IconButton";
import { useDiscardDropImportFile, useMatchDropImportFile } from "@hooks/api";

import { defaultMatchQuery, fileTitle } from "../helpers";
import { fileError, fileInfo, fileMeta, fileName, needsPicker, needsRow, needsRowLine, rowActions } from "../styles";
import type { NeedsHelpRowProps } from "../types";
import { CopyChoice } from "./CopyChoice";

export function NeedsHelpRow({ file, divided }: NeedsHelpRowProps) {
  const { t } = useTranslation("library");
  const [searching, setSearching] = useState(false);
  const match = useMatchDropImportFile();
  const discard = useDiscardDropImportFile();

  const isPendingMatch = file.status === DropImportFileStatus.enum.pending_match;
  const collision = file.status === DropImportFileStatus.enum.awaiting_choice ? file.collision : null;
  const hint = isPendingMatch
    ? t(searching ? "dropImport.match.pickOne" : "dropImport.match.which")
    : t(collision ? "dropImport.collision.which" : "dropImport.collision.unreadable");

  return (
    <div className={needsRow({ divided })} data-status={file.status}>
      <div className={needsRowLine()}>
        <div className={fileInfo()}>
          <span className={fileName()} title={file.original_name}>
            {fileTitle(file)}
          </span>
          <span className={fileMeta()}>{hint}</span>
          {file.error ? <span className={fileError()}>{file.error}</span> : null}
        </div>
        <div className={rowActions()}>
          {isPendingMatch && !searching ? (
            <Button size="sm" onClick={() => setSearching(true)}>
              {t("dropImport.match.findIt")}
            </Button>
          ) : null}
          {collision ? <CopyChoice file={file} collision={collision} /> : null}
          {collision ? null : (
            <IconButton
              icon={Trash2}
              size="sm"
              aria-label={t("dropImport.match.discardAria", { name: file.original_name })}
              onClick={() => discard.mutate({ fileId: file.id })}
              disabled={discard.isPending}
            />
          )}
        </div>
      </div>
      {isPendingMatch && searching ? (
        <div className={needsPicker()}>
          <CatalogTrackPicker
            initialQuery={defaultMatchQuery(file)}
            busy={match.isPending}
            onPick={(track) => match.mutate({ fileId: file.id, externalId: track.id })}
            onClose={() => setSearching(false)}
          />
        </div>
      ) : null}
    </div>
  );
}
