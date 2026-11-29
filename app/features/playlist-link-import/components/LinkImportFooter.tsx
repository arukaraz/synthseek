"use client";

import { Button } from "@components/ui/Button";
import { useTranslation } from "react-i18next";

import { footerRow } from "../styles";
import type { LinkImportFooterProps } from "../types";

export function LinkImportFooter({ confirmLabel, confirmDisabled, onCancel, onConfirm }: LinkImportFooterProps) {
  const { t } = useTranslation("common");

  return (
    <div className={footerRow()}>
      <Button type="button" variant="ghost" onClick={onCancel}>
        {t("cancel")}
      </Button>
      <Button type="button" disabled={confirmDisabled} onClick={onConfirm}>
        {confirmLabel}
      </Button>
    </div>
  );
}
