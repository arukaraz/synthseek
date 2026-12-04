"use client";

import { CircleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ModalActionBar } from "@components/ui/ModalActionBar";
import { ProgressBar } from "@components/ui/ProgressBar";
import { usePortabilityProgress } from "@hooks/api/subscriptions/usePortabilityProgress";

import { ReviewPanel } from "../components/ReviewPanel";
import {
  footerNote,
  modalBody,
  noticeBody,
  noticeBox,
  noticeDetail,
  noticeIcon,
  noticeTitle,
  progressCount,
  progressHead,
  progressTitle,
  progressWrap,
} from "../styles";
import type { CheckStepProps } from "../types";

export function CheckStep({ flow, onClose }: CheckStepProps) {
  const { t } = useTranslation("library");
  const progress = usePortabilityProgress(flow.jobId);
  const percent = progress && progress.total > 0 ? Math.round((progress.processed / progress.total) * 100) : 0;
  const preview = flow.preview;

  if (preview === undefined && flow.errorMessage !== null && !flow.isPreviewing) {
    return (
      <>
        <div className={modalBody()}>
          <div role="alert" className={noticeBox()}>
            <CircleAlert className={noticeIcon()} aria-hidden="true" />
            <div className={noticeBody()}>
              <span className={noticeTitle()}>{t("jspfImport.check.unreadableTitle")}</span>
              <span className={noticeDetail()}>{flow.errorMessage}</span>
            </div>
          </div>
        </div>
        <ModalActionBar
          cancel={{ label: t("jspfImport.check.close"), onClick: onClose }}
          save={{ label: t("jspfImport.check.tryAnother"), onClick: flow.back }}
        />
      </>
    );
  }

  if (preview === undefined || flow.isCommitting) {
    const committing = flow.isCommitting;
    return (
      <>
        <div className={modalBody()}>
          <div className={progressWrap()}>
            <div className={progressHead()}>
              <span className={progressTitle()}>
                {committing ? t("jspfImport.check.creating") : t("jspfImport.check.matching")}
              </span>
              {progress ? (
                <span className={progressCount()}>
                  {t("jspfImport.check.count", { done: progress.processed, total: progress.total })}
                </span>
              ) : null}
            </div>
            <ProgressBar progress={percent} isActive label={t("jspfImport.check.progressAria")} />
          </div>
        </div>
        <ModalActionBar
          start={committing ? <span className={footerNote()}>{t("jspfImport.check.noteRunning")}</span> : undefined}
          cancel={
            committing
              ? { label: t("jspfImport.check.close"), onClick: onClose }
              : { label: t("jspfImport.check.back"), onClick: flow.back }
          }
        />
      </>
    );
  }

  const chosen = flow.selected.size;

  return (
    <>
      <div className={modalBody()}>
        <ReviewPanel
          preview={preview}
          selected={flow.selected}
          picks={flow.picks}
          onToggleTrack={flow.toggleTrack}
          onPickTrack={flow.pickTrack}
        />
      </div>
      <ModalActionBar
        start={<span className={footerNote()}>{t("jspfImport.check.noteReview")}</span>}
        cancel={{ label: t("jspfImport.check.back"), onClick: flow.back }}
        save={{
          label: t("jspfImport.check.import", { count: chosen }),
          onClick: flow.confirm,
          disabled: chosen === 0,
        }}
      />
    </>
  );
}
