"use client";

import { useTranslation } from "react-i18next";

import { DeleteButton } from "@components/ui/DeleteButton";

import { actionsEnd } from "./styles";
import type { FileActionButtonProps } from "./types";

export function LeaveOutButton({ file, desk, label }: FileActionButtonProps) {
  const { t } = useTranslation("library");

  return (
    <DeleteButton
      label={label ?? t("dropImport.action.leaveOut")}
      className={actionsEnd()}
      disabled={desk.busy}
      onClick={() => desk.leaveOut(file)}
    />
  );
}
