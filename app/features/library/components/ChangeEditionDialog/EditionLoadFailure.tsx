"use client";

import { Button } from "@components/ui/Button";
import { Notice } from "@components/ui/Notice";
import { extractAppCode } from "@modules/errors";
import { useTranslation } from "react-i18next";

import { retryAction } from "./styles";
import type { EditionLoadFailureProps } from "./types";

export function EditionLoadFailure({ error, onRetry }: EditionLoadFailureProps) {
  const { t } = useTranslation(["library", "errors"]);
  const catalogDown = extractAppCode(error) === "CATALOG_UNAVAILABLE";

  return (
    <Notice
      variant="danger"
      title={catalogDown ? t("errors:CATALOG_UNAVAILABLE.title") : t("library:editionDialog.failed")}
    >
      <span>{catalogDown ? t("errors:CATALOG_UNAVAILABLE.description") : t("library:editionDialog.failedHint")}</span>
      <div className={retryAction()}>
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t("library:editionDialog.retry")}
        </Button>
      </div>
    </Notice>
  );
}
