"use client";

import { Button } from "@components/ui/Button";
import { EmptyState } from "@components/ui/EmptyState";
import { extractAppCode } from "@modules/errors";
import { AlertCircle, CloudOff, SearchX } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { GenreFailureProps } from "../types";

export function GenreFailure({ error, onRetry }: GenreFailureProps) {
  const { t } = useTranslation(["discover", "errors"]);
  const code = extractAppCode(error);

  if (code === "CATALOG_ITEM_NOT_FOUND") {
    return (
      <EmptyState
        icon={SearchX}
        title={t("discover:category.notFoundTitle")}
        description={t("discover:category.notFoundDescription")}
      />
    );
  }

  const catalogDown = code === "CATALOG_UNAVAILABLE";
  return (
    <EmptyState
      icon={catalogDown ? CloudOff : AlertCircle}
      title={catalogDown ? t("errors:CATALOG_UNAVAILABLE.title") : t("discover:category.errorTitle")}
      description={catalogDown ? t("errors:CATALOG_UNAVAILABLE.description") : t("discover:category.errorDescription")}
      action={
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t("discover:category.retry")}
        </Button>
      }
    />
  );
}
