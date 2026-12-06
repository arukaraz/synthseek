"use client";

import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { useMatchDropImportFile } from "@hooks/api";

import { conflictSong } from "../helpers";
import { useAnyway } from "../styles";
import type { UseAnywayButtonProps } from "../types";

export function UseAnywayButton({ fileId, conflict }: UseAnywayButtonProps) {
  const { t } = useTranslation("library");
  const match = useMatchDropImportFile();

  return (
    <Button
      variant="secondary"
      size="sm"
      className={useAnyway()}
      aria-label={t("dropImport.match.useAnywayAria", { song: conflictSong(conflict.matched) })}
      disabled={match.isPending}
      onClick={() => match.mutate({ fileId, externalId: conflict.matched.externalId })}
    >
      {t("dropImport.match.useAnyway")}
    </Button>
  );
}
