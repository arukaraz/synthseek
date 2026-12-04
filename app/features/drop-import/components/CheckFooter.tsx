"use client";

import { useTranslation } from "react-i18next";

import { ModalActionBar } from "@components/ui/ModalActionBar";

import { canSkip } from "../helpers";
import { footerNote } from "../styles";
import type { CheckFooterProps } from "../types";

export function CheckFooter({ batch, onClose, onSkip }: CheckFooterProps) {
  const { t } = useTranslation("library");
  const skippable = canSkip(batch);

  return (
    <ModalActionBar
      start={
        <span className={footerNote()}>
          {t(skippable ? "dropImport.check.noteWaiting" : "dropImport.check.noteRunning")}
        </span>
      }
      cancel={{ label: t("dropImport.check.close"), onClick: onClose }}
      save={skippable ? { label: t("dropImport.check.skip"), onClick: onSkip } : undefined}
    />
  );
}
