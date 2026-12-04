"use client";

import { useTranslation } from "react-i18next";

import { ProgressBar } from "@components/ui/ProgressBar";
import { isDropImportBatchInFlight } from "@utils/status-helpers";

import { needsHelp, settledCount, settledPercent } from "../helpers";
import { fileList, needsBox, needsTitle, progressCount, progressHead, progressTitle } from "../styles";
import type { CheckStepProps } from "../types";
import { FileStatusRow } from "./FileStatusRow";
import { NeedsHelpRow } from "./NeedsHelpRow";
import { RejectedFilesList } from "./RejectedFilesList";

export function CheckStep({ batch, rejected }: CheckStepProps) {
  const { t } = useTranslation("library");
  const running = isDropImportBatchInFlight(batch.status);
  const waiting = batch.files.filter(needsHelp);
  const others = batch.files.filter((file) => !needsHelp(file));

  return (
    <>
      <RejectedFilesList entries={rejected} />

      <div className="flex flex-col gap-2">
        <div className={progressHead()}>
          <span className={progressTitle()}>
            {running ? t("dropImport.check.adding") : t("dropImport.check.needs", { count: waiting.length })}
          </span>
          <span className={progressCount()}>
            {t("dropImport.check.count", { done: settledCount(batch), total: batch.total_files })}
          </span>
        </div>
        <ProgressBar progress={settledPercent(batch)} isActive={running} label={t("dropImport.check.progressAria")} />
      </div>

      {waiting.length > 0 ? (
        <section aria-labelledby="drop-import-needs" className={needsBox()}>
          <span id="drop-import-needs" className={needsTitle()}>
            {t("dropImport.check.needsTitle")}
          </span>
          {waiting.map((file, index) => (
            <NeedsHelpRow key={file.id} file={file} divided={index > 0} />
          ))}
        </section>
      ) : null}

      {others.length > 0 ? (
        <ul className={fileList()}>
          {others.map((file) => (
            <FileStatusRow key={file.id} file={file} />
          ))}
        </ul>
      ) : null}
    </>
  );
}
