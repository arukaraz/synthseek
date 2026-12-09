"use client";

import { Minus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmationModal } from "@components/ui/ConfirmationModal";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@components/ui/Dialog";
import { Spinner } from "@components/ui/Spinner";
import { Stepper } from "@components/ui/Stepper";
import { closeButton } from "@components/ui/styles";
import { useDropImportBatch, useDropImportUpload } from "@hooks/api";
import type { DropImportRejectedEntry, DropImportUploadOutcome } from "@hooks/api";

import { DoneStep } from "./components/DoneStep";
import { RejectedFilesList } from "./components/RejectedFilesList";
import { ReviewStep } from "./components/ReviewStep";
import { UploadPanel } from "./components/UploadPanel";
import { DROP_IMPORT_STEPS, STEP_LABEL_KEYS } from "./constants";
import { deriveStep, descriptionKeyOf, keepsDockOnClose } from "./helpers";
import { useMinimizedDropImport } from "./hooks/useMinimizedDropImport";
import { usePlaylistHandoff } from "./hooks/usePlaylistHandoff";
import { errorText, modalBody, modalContent, modalHeader, modalHeading } from "./styles";
import type { ChosenStep, DropImportModalProps } from "./types";

export function DropImportModal({ open, onOpenChange, initialBatchId = null }: DropImportModalProps) {
  const { t } = useTranslation("library");
  const [batchId, setBatchId] = useState<string | null>(initialBatchId);
  const [rejected, setRejected] = useState<DropImportRejectedEntry[]>([]);
  const [chosenStep, setChosenStep] = useState<ChosenStep>(null);
  const [confirmStop, setConfirmStop] = useState(false);
  const shownRef = useRef(open);
  const batch = useDropImportBatch(open ? batchId : null);
  const handoff = usePlaylistHandoff();
  const uploader = useDropImportUpload();
  const [minimizedId, setMinimizedId] = useMinimizedDropImport();
  const { reset: resetHandoff } = handoff;
  const { isUploading, cancel } = uploader;

  useEffect(() => {
    setBatchId(open ? initialBatchId : null);
    setRejected([]);
    setChosenStep(null);
    resetHandoff();
  }, [open, initialBatchId, resetHandoff]);

  useEffect(() => {
    shownRef.current = open;
    return () => {
      shownRef.current = false;
    };
  }, [open]);

  useEffect(() => {
    if (!isUploading) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isUploading]);

  const forgetMinimized = () => {
    if (batchId !== null && minimizedId === batchId) setMinimizedId(null);
  };

  const restart = () => {
    forgetMinimized();
    setBatchId(null);
    setRejected([]);
    setChosenStep(null);
    resetHandoff();
  };

  const handleResult = (result: DropImportUploadOutcome) => {
    if (result.ok && !shownRef.current) {
      setMinimizedId(result.batchId);
      return;
    }
    setRejected(result.rejected);
    if (result.ok) setBatchId(result.batchId);
  };

  const minimize = () => {
    if (batchId === null) return;
    setMinimizedId(batchId);
    onOpenChange(false);
  };

  const close = () => {
    if (isUploading) {
      setConfirmStop(true);
      return;
    }
    if (batchId !== null && keepsDockOnClose(batch.data)) {
      minimize();
      return;
    }
    forgetMinimized();
    onOpenChange(false);
  };

  const stopUpload = () => {
    setConfirmStop(false);
    const partSent = cancel();
    if (batchId !== null && (partSent || keepsDockOnClose(batch.data))) {
      minimize();
      return;
    }
    forgetMinimized();
    onOpenChange(false);
  };

  const step = deriveStep(batch.data, chosenStep);
  const loading = batchId !== null && batch.data === undefined;
  const minimizable = batchId !== null && !isUploading;
  const reviewing = step === "check" && batch.data !== undefined;

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (next) onOpenChange(true);
          else close();
        }}
      >
        <DialogContent animation="panel" className={modalContent({ wide: reviewing })}>
          <div className={modalHeader()}>
            <div className={modalHeading({ minimizable })}>
              <DialogTitle>{t("dropImport.modal.title")}</DialogTitle>
              <DialogDescription>{t(descriptionKeyOf(step, batch.data))}</DialogDescription>
            </div>
            <Stepper
              steps={DROP_IMPORT_STEPS.map((key) => t(STEP_LABEL_KEYS[key]))}
              current={DROP_IMPORT_STEPS.indexOf(step)}
              ariaLabel={t("dropImport.modal.steps.label")}
            />
          </div>

          {minimizable ? (
            <button
              type="button"
              className={closeButton({ position: "beforeClose" })}
              onClick={minimize}
              aria-label={t("dropImport.modal.minimize")}
              title={t("dropImport.modal.minimize")}
            >
              <Minus className="relative size-4" />
            </button>
          ) : null}

          {loading ? (
            <div className={modalBody()}>
              {batch.isError ? (
                <span className={errorText()}>{t("dropImport.modal.loadError")}</span>
              ) : (
                <div className="flex justify-center py-8">
                  <Spinner size="md" />
                </div>
              )}
            </div>
          ) : batch.data === undefined ? (
            <div className={modalBody()}>
              <UploadPanel uploader={uploader} onResult={handleResult} />
              <RejectedFilesList entries={rejected} />
            </div>
          ) : step === "check" ? (
            <ReviewStep
              key={batch.data.id}
              batch={batch.data}
              rejected={rejected}
              uploader={uploader}
              onRejected={setRejected}
              onAdd={() => setChosenStep(null)}
              onForward={() => setChosenStep(null)}
              onClose={close}
            />
          ) : (
            <DoneStep
              batch={batch.data}
              handoff={handoff}
              onBack={() => setChosenStep("check")}
              onClose={close}
              onRestart={restart}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        isOpen={confirmStop}
        onClose={() => setConfirmStop(false)}
        onConfirm={stopUpload}
        title={t("dropImport.stopUpload.title")}
        message={t("dropImport.stopUpload.message")}
        confirmText={t("dropImport.stopUpload.confirm")}
        cancelText={t("dropImport.stopUpload.cancel")}
        variant="warning"
      />
    </>
  );
}
