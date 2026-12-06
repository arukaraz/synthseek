"use client";

import { useTranslation } from "react-i18next";

import { ModalActionBar } from "@components/ui/ModalActionBar";
import { isDropImportBatchInFlight } from "@utils/status-helpers";

import { footerNote } from "../styles";
import type { CheckFooterProps } from "../types";

export function CheckFooter({ batch, onClose, onForward }: CheckFooterProps) {
  const { t } = useTranslation("library");
  const running = isDropImportBatchInFlight(batch.status);
  const forwardLabel = batch.pending_files > 0 ? t("dropImport.check.skip") : t("dropImport.check.continue");

  return (
    <ModalActionBar
      start={running ? <span className={footerNote()}>{t("dropImport.check.noteRunning")}</span> : undefined}
      cancel={{ label: t("dropImport.check.close"), onClick: onClose }}
      save={running ? undefined : { label: forwardLabel, onClick: onForward }}
    />
  );
}
