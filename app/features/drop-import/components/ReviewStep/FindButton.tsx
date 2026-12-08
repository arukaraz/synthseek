"use client";

import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";

import type { FileActionButtonProps } from "./types";

export function FindButton({ file, desk, label }: FileActionButtonProps) {
  const { t } = useTranslation("library");

  return (
    <Button variant="secondary" size="sm" onClick={() => desk.setFindingId(file.id)}>
      <Search aria-hidden />
      {label ?? t("dropImport.action.findIt")}
    </Button>
  );
}
