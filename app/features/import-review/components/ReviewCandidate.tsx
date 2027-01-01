"use client";

import { Check } from "lucide-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { HeldImportStatus, RequestStatus } from "@api/__generated__/types";
import { TrackRetrySchedule } from "@components/TrackRetrySchedule";
import { Button } from "@components/ui/Button";
import { ConfirmationModal } from "@components/ui/ConfirmationModal";
import { DeleteButton } from "@components/ui/DeleteButton";
import { DisclosureToggle } from "@components/ui/DisclosureToggle";
import { Notice } from "@components/ui/Notice";
import { PreviewButton } from "@components/ui/PreviewButton";
import { useApproveHeldImport, useDiscardHeldImport } from "@hooks/api";
import { enqueueReviewApproval } from "@hooks/api/subscriptions";
import { useTrackPreview } from "@hooks/ui/trackPreview";
import { useDownloadSourceLabel } from "@hooks/ui/useDownloadSourceLabel";
import { audioFileLabel } from "@utils/audio-file-label";
import { formatBytes, formatRelativeTime } from "@utils/formatters";

import { heldFileClip, heldImportErrorKey, namedExtension } from "../helpers";
import {
  actionsRow,
  approveNarrow,
  approveSub,
  approveWide,
  candidateBlock,
  candidateMeta,
  candidateName,
  candidatePanel,
  candidateRow,
  candidateSub,
  errorNotice,
  evidenceText,
  filenameText,
  itemTitle,
} from "../styles";
import type { ReviewCandidateProps } from "../types";
import { ReviewCompareTable } from "./ReviewCompareTable";
import { ReviewReasonBadge } from "./ReviewReasonBadge";

export function ReviewCandidate({ item, index, siblings }: ReviewCandidateProps) {
  const { t } = useTranslation("requests");
  const sourceLabel = useDownloadSourceLabel();
  const approve = useApproveHeldImport();
  const discard = useDiscardHeldImport();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();

  const trackLabel = t("review.trackDisplay", { title: item.track.title, artist: item.track.artist });
  const audition = useTrackPreview(heldFileClip(item.id, trackLabel));
  const hasFailed = item.status === HeldImportStatus.enum.import_failed;
  const isBusy = item.status === HeldImportStatus.enum.importing || approve.isPending || discard.isPending;
  const haveCopy = item.track.status === RequestStatus.enum.complete;
  const titled = siblings === 0;
  const fileLabel = t("review.candidate.index", { index: index + 1 });

  const handleApprove = () => {
    enqueueReviewApproval({ key: item.id, name: trackLabel });
    approve.mutate({ id: item.id });
  };

  return (
    <section className={candidateBlock()} data-status={item.status} aria-label={titled ? trackLabel : fileLabel}>
      <div className={candidateRow()}>
        {hasFailed ? null : (
          <PreviewButton
            title={trackLabel}
            subject="file"
            status={audition.status}
            clock={audition.clock}
            available
            onToggle={audition.toggle}
          />
        )}
        <div className={candidateName()}>
          <span className={itemTitle()}>{titled ? item.track.title : fileLabel}</span>
          <span className={candidateSub()}>
            {titled ? item.track.artist : `${sourceLabel(item.source)} · ${formatBytes(item.sizeBytes)}`}
          </span>
        </div>
        <ReviewReasonBadge reason={item.reason} />
        <DisclosureToggle
          expanded={expanded}
          onToggle={() => setExpanded((open) => !open)}
          name={titled ? trackLabel : fileLabel}
          controls={panelId}
        />
      </div>

      {expanded ? (
        <div id={panelId} className={candidatePanel()}>
          <span className={candidateMeta()}>
            <span title={t("review.columns.source")}>{sourceLabel(item.source)}</span>
            {item.sourceUsername.length > 0 ? (
              <>
                {" · "}
                <span title={t("review.columns.peer")}>{item.sourceUsername}</span>
              </>
            ) : null}
            {" · "}
            {item.file !== null ? (
              <>
                <span title={t("review.columns.format")}>
                  {audioFileLabel(item.file, {
                    bitrate: (value) => t("trackDetail.bitrate", { value }),
                    sampling: (bits, khz) => t("trackDetail.sampling", { bits, khz }),
                  })}
                </span>
                {" · "}
              </>
            ) : null}
            <span title={t("review.columns.size")}>{formatBytes(item.sizeBytes)}</span>
            {" · "}
            <span title={t("review.columns.age")}>
              {t("review.candidate.held", { age: formatRelativeTime(new Date(item.createdAt)) })}
            </span>
          </span>

          {titled ? (
            <TrackRetrySchedule nextRetryAt={item.track.nextRetryAt} retryCount={item.track.retryCount} />
          ) : null}

          <ReviewCompareTable item={item} />

          <span className={filenameText()} title={item.originalFilename}>
            {item.originalFilename}
          </span>

          {item.file?.misnamed ? (
            <Notice
              variant="warning"
              title={t("review.candidate.misnamed", {
                format: item.file.format.toUpperCase(),
                extension: namedExtension(item.originalFilename),
              })}
            />
          ) : null}

          {haveCopy && !hasFailed ? <p className={evidenceText()}>{t("review.candidate.haveCopy")}</p> : null}

          {hasFailed || item.error ? (
            <div className={errorNotice()}>
              {item.error ? <p>{t(heldImportErrorKey(item.error))}</p> : null}
              {hasFailed ? <p>{t("review.failedNotice")}</p> : null}
            </div>
          ) : null}

          <div className={actionsRow()}>
            <DeleteButton
              label={t("review.actions.discard")}
              disabled={isBusy}
              onClick={() => setIsConfirmOpen(true)}
            />
            {hasFailed ? null : (
              <Button size="sm" disabled={isBusy} onClick={handleApprove}>
                <Check />
                {siblings > 0 ? (
                  <>
                    <span className={approveNarrow()}>{t("review.actions.approve")}</span>
                    <span className={approveWide()}>{t("review.actions.approveThisFile")}</span>
                    <span className={approveSub()}>{t("review.actions.discardsOthers", { count: siblings })}</span>
                  </>
                ) : (
                  t("review.actions.approve")
                )}
              </Button>
            )}
          </div>
        </div>
      ) : null}

      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => discard.mutate({ id: item.id })}
        title={t("review.confirmDiscard.title", { name: item.track.title })}
        message={
          siblings > 0
            ? t("review.confirmDiscard.messageSiblings", { count: siblings })
            : t(haveCopy ? "review.confirmDiscard.messageHaveCopy" : "review.confirmDiscard.message")
        }
        confirmText={t("review.confirmDiscard.confirm")}
        variant="danger"
      />
    </section>
  );
}
