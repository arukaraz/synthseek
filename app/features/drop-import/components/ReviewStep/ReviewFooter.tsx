"use client";

import { FileAudio, Plus, Undo2 } from "lucide-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { DeleteButton } from "@components/ui/DeleteButton";
import { ModalActionBar } from "@components/ui/ModalActionBar";
import { isDropImportBatchSettled } from "@utils/status-helpers";

import { ACCEPTED_UPLOAD_EXTENSIONS } from "../../constants";
import { footerNote } from "../../styles";
import { footerSelected, hiddenInput } from "./styles";
import type { ReviewFooterProps } from "./types";

export function ReviewFooter({ desk, onAdd, onForward, onClose }: ReviewFooterProps) {
  const { t } = useTranslation("library");
  const inputRef = useRef<HTMLInputElement>(null);
  const close = { label: t("dropImport.footer.close"), onClick: onClose };

  if (desk.phase !== "review") {
    return (
      <ModalActionBar
        start={<span className={footerNote()}>{t("dropImport.footer.keepsGoing")}</span>}
        cancel={close}
      />
    );
  }

  const ready = desk.model.counts.ready;
  const note = desk.isAddingFiles ? t("dropImport.footer.uploading") : desk.note;

  return (
    <ModalActionBar
      start={
        desk.checked.length > 0 ? (
          <>
            <span className={footerSelected()}>{t("dropImport.footer.selected", { count: desk.checked.length })}</span>
            {desk.trusted ? (
              <Button variant="secondary" size="sm" disabled={desk.busy} onClick={desk.keepChecked}>
                <FileAudio aria-hidden />
                {t("dropImport.footer.keep")}
              </Button>
            ) : null}
            <DeleteButton label={t("dropImport.action.leaveOut")} disabled={desk.busy} onClick={desk.leaveOutChecked} />
            <Button variant="ghost" size="sm" onClick={desk.clearChecked}>
              {t("dropImport.footer.clear")}
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="sm" disabled={desk.isAddingFiles} onClick={() => inputRef.current?.click()}>
              <Plus aria-hidden />
              {t("dropImport.footer.addFiles")}
            </Button>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept={ACCEPTED_UPLOAD_EXTENSIONS}
              className={hiddenInput()}
              tabIndex={-1}
              aria-hidden="true"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                event.target.value = "";
                desk.addFiles(files);
              }}
            />
            <Button variant="ghost" size="sm" disabled={!desk.batch.can_undo || desk.busy} onClick={desk.undo}>
              <Undo2 aria-hidden />
              {t("dropImport.footer.undo")}
            </Button>
            {note === null ? null : (
              <span className={footerNote()} role="status">
                {note}
              </span>
            )}
          </>
        )
      }
      cancel={close}
      save={
        isDropImportBatchSettled(desk.batch.status)
          ? { label: t("dropImport.footer.continue"), onClick: onForward }
          : {
              label: t("dropImport.footer.add", { count: ready }),
              onClick: () => {
                onAdd();
                desk.add();
              },
              disabled: ready === 0 || desk.busy,
            }
      }
    />
  );
}
