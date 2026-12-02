"use client";

import { Button } from "@components/ui/Button";
import { EmptyState } from "@components/ui/EmptyState";
import { extractAppCode } from "@modules/errors";
import { AlertCircle, CloudOff } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { SearchFailureProps } from "./types";

export function SearchFailure({ error, onRetry }: SearchFailureProps) {
  const { t } = useTranslation(["search", "errors"]);
  const catalogDown = extractAppCode(error) === "CATALOG_UNAVAILABLE";

  return (
    <EmptyState
      icon={catalogDown ? CloudOff : AlertCircle}
      title={catalogDown ? t("errors:CATALOG_UNAVAILABLE.title") : t("search:results.failed.title")}
      description={catalogDown ? t("errors:CATALOG_UNAVAILABLE.description") : t("search:results.failed.description")}
      action={
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t("search:results.retry")}
        </Button>
      }
    />
  );
}
