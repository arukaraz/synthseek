"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@components/ui/Dialog";
import { Spinner } from "@components/ui/Spinner";
import { Stepper } from "@components/ui/Stepper";
import { useDropImportBatch } from "@hooks/api";
import type { DropImportRejectedEntry, DropImportUploadResult } from "@hooks/api";

import { CheckFooter } from "./components/CheckFooter";
import { CheckStep } from "./components/CheckStep";
import { DoneStep } from "./components/DoneStep";
import { RejectedFilesList } from "./components/RejectedFilesList";
import { UploadPanel } from "./components/UploadPanel";
import { DROP_IMPORT_STEPS, STEP_DESCRIPTION_KEYS, STEP_LABEL_KEYS } from "./constants";
import { deriveStep } from "./helpers";
import { usePlaylistHandoff } from "./hooks/usePlaylistHandoff";
import { errorText, modalBody, modalContent, modalHeader, modalHeading } from "./styles";
import type { DropImportModalProps } from "./types";

export function DropImportModal({ open, onOpenChange, initialBatchId = null }: DropImportModalProps) {
  const { t } = useTranslation("library");
  const [batchId, setBatchId] = useState<string | null>(initialBatchId);
  const [rejected, setRejected] = useState<DropImportRejectedEntry[]>([]);
  const [skipped, setSkipped] = useState(false);
  const batch = useDropImportBatch(open ? batchId : null);
  const handoff = usePlaylistHandoff();
  const { reset: resetHandoff } = handoff;

  useEffect(() => {
    setBatchId(open ? initialBatchId : null);
    setRejected([]);
    setSkipped(false);
    resetHandoff();
  }, [open, initialBatchId, resetHandoff]);

  const restart = () => {
    setBatchId(null);
    setRejected([]);
    setSkipped(false);
    resetHandoff();
  };

  const handleResult = (result: DropImportUploadResult) => {
    setRejected(result.rejected);
    if (result.ok) setBatchId(result.batchId);
  };

  const close = () => onOpenChange(false);
  const step = deriveStep(batch.data, skipped);
  const loading = batchId !== null && batch.data === undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent animation="panel" className={modalContent()}>
        <div className={modalHeader()}>
          <div className={modalHeading()}>
            <DialogTitle>{t("dropImport.modal.title")}</DialogTitle>
            <DialogDescription>{t(STEP_DESCRIPTION_KEYS[step])}</DialogDescription>
          </div>
          <Stepper
            steps={DROP_IMPORT_STEPS.map((key) => t(STEP_LABEL_KEYS[key]))}
            current={DROP_IMPORT_STEPS.indexOf(step)}
            ariaLabel={t("dropImport.modal.steps.label")}
          />
        </div>

        {loading ? (
          <div className={modalBody()}>
            {batch.isError ? (
              <span className={errorText()}>{t("dropImport.check.loadError")}</span>
            ) : (
              <div className="flex justify-center py-8">
                <Spinner size="md" />
              </div>
            )}
          </div>
        ) : batch.data === undefined ? (
          <div className={modalBody()}>
            <UploadPanel onResult={handleResult} />
            <RejectedFilesList entries={rejected} />
          </div>
        ) : step === "check" ? (
          <>
            <div className={modalBody()}>
              <CheckStep batch={batch.data} rejected={rejected} />
            </div>
            <CheckFooter batch={batch.data} onClose={close} onSkip={() => setSkipped(true)} />
          </>
        ) : (
          <DoneStep
            batch={batch.data}
            handoff={handoff}
            onBackToCheck={() => setSkipped(false)}
            onClose={close}
            onRestart={restart}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
