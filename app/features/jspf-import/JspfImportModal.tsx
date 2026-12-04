"use client";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@components/ui/Dialog";
import { Stepper } from "@components/ui/Stepper";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { IMPORT_STEPS, STEP_DESCRIPTION_KEYS, STEP_LABEL_KEYS } from "./constants";
import { useJspfImportFlow } from "./hooks/useJspfImportFlow";
import { CheckStep } from "./steps/CheckStep";
import { DoneStep } from "./steps/DoneStep";
import { SourceStep } from "./steps/SourceStep";
import { modalBody, modalContent, modalHeader, modalHeading } from "./styles";
import type { JspfImportModalProps } from "./types";

export function JspfImportModal({ open, onOpenChange }: JspfImportModalProps) {
  const { t } = useTranslation("library");
  const flow = useJspfImportFlow();
  const close = () => onOpenChange(false);

  useEffect(() => {
    if (!open) flow.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent animation="panel" className={modalContent()}>
        <div className={modalHeader()}>
          <div className={modalHeading()}>
            <DialogTitle>{t("jspfImport.modal.title")}</DialogTitle>
            <DialogDescription>{t(STEP_DESCRIPTION_KEYS[flow.step])}</DialogDescription>
          </div>
          <Stepper
            steps={IMPORT_STEPS.map((key) => t(STEP_LABEL_KEYS[key]))}
            current={IMPORT_STEPS.indexOf(flow.step)}
            ariaLabel={t("jspfImport.modal.steps.label")}
          />
        </div>

        {flow.step === "choose" ? (
          <div className={modalBody()}>
            <SourceStep onLoaded={flow.loadPayload} />
          </div>
        ) : flow.step === "done" && flow.report !== null && flow.committed !== null ? (
          <DoneStep report={flow.report} counts={flow.committed} onClose={close} />
        ) : (
          <CheckStep flow={flow} onClose={close} />
        )}
      </DialogContent>
    </Dialog>
  );
}
