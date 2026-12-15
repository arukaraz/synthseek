"use client";

import { RotateCcw } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import { resetButton, resetGlyph, unsavedGlyph } from "./styles";
import type { ResetControlProps } from "./types";

export function ResetControl({ name, label, resetTitle, changed, unsaved, onReset }: ResetControlProps) {
  const { t } = useTranslation("themeEditor");
  const noteId = useId();

  return (
    <button
      type="button"
      className={resetButton({ shown: changed || unsaved })}
      title={changed ? resetTitle : undefined}
      aria-label={label}
      aria-describedby={unsaved ? noteId : undefined}
      disabled={!changed}
      onClick={() => onReset(name)}
    >
      {unsaved ? (
        <>
          <span className={unsavedGlyph()} aria-hidden />
          <span id={noteId} className="sr-only">
            {t("bar.unsaved")}
          </span>
        </>
      ) : (
        <RotateCcw className={resetGlyph()} aria-hidden />
      )}
    </button>
  );
}
