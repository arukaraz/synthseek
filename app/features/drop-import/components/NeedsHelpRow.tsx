"use client";

import { useId } from "react";
import { useTranslation } from "react-i18next";

import { DropImportFileStatus } from "@api/__generated__/types";
import { CatalogTrackPicker } from "@components/CatalogTrackPicker";
import { Button } from "@components/ui/Button";
import { DeleteButton } from "@components/ui/DeleteButton";
import { DisclosureToggle } from "@components/ui/DisclosureToggle";
import { PreviewButton } from "@components/ui/PreviewButton";
import { useDiscardDropImportFile } from "@hooks/api";
import { useTrackPreview } from "@hooks/ui/trackPreview";

import { conflictHint, defaultMatchQuery, stagedFileClip } from "../helpers";
import { needsPicker, needsRow, needsRowLine, pickerHint, rowActions, rowFileName } from "../styles";
import type { NeedsHelpRowProps } from "../types";
import { FileDetails } from "./FileDetails";

export function NeedsHelpRow({
  file,
  divided,
  expanded,
  onToggle,
  searching,
  onSearchingChange,
  picking,
  onPick,
}: NeedsHelpRowProps) {
  const { t } = useTranslation("library");
  const panelId = useId();
  const discard = useDiscardDropImportFile();
  const audition = useTrackPreview(stagedFileClip(file));

  const isPendingMatch = file.status === DropImportFileStatus.enum.pending_match;
  const collision = file.status === DropImportFileStatus.enum.awaiting_choice ? file.collision : null;
  const conflictText = isPendingMatch && file.identity_conflict ? conflictHint(file.identity_conflict) : null;
  const pendingHint = conflictText ? t(conflictText.key, conflictText.values) : t("dropImport.match.which");
  const hint = isPendingMatch
    ? pendingHint
    : t(collision ? "dropImport.collision.which" : "dropImport.collision.unreadable");

  return (
    <div className={needsRow({ divided })} data-status={file.status}>
      <div className={needsRowLine()}>
        <DisclosureToggle expanded={expanded} onToggle={onToggle} name={file.original_name} controls={panelId} />
        <PreviewButton
          title={file.original_name}
          subject="file"
          status={audition.status}
          clock={audition.clock}
          available
          onToggle={audition.toggle}
        />
        <span className={rowFileName()} title={file.original_name}>
          {file.original_name}
        </span>
        <div className={rowActions()}>
          {isPendingMatch && !searching ? (
            <Button size="sm" onClick={() => onSearchingChange(true)}>
              {t("dropImport.match.findIt")}
            </Button>
          ) : null}
          {collision ? null : (
            <DeleteButton
              iconOnly
              label={t("dropImport.match.discardAria", { name: file.original_name })}
              onClick={() => discard.mutate({ fileId: file.id })}
              disabled={discard.isPending}
            />
          )}
        </div>
      </div>
      {expanded ? <FileDetails id={panelId} file={file} hint={hint} /> : null}
      {isPendingMatch && searching ? (
        <div className={needsPicker()}>
          <p className={pickerHint()}>{t("dropImport.match.pickOne")}</p>
          <CatalogTrackPicker
            initialQuery={defaultMatchQuery(file)}
            busy={picking}
            onPick={(track) => onPick(track.id)}
            onClose={() => onSearchingChange(false)}
          />
        </div>
      ) : null}
    </div>
  );
}
