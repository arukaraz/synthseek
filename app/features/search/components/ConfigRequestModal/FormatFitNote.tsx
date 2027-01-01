"use client";

import { useTranslation } from "react-i18next";

import { RequestMatchingMode } from "@api/__generated__/types";
import { Button } from "@components/ui/Button";
import { Notice } from "@components/ui/Notice";

import { BLOCKED_COPY_KEYS } from "./constants";
import { formatFitOf, presetFitOf } from "./formatFit";
import { describeSources, isLosslessActive, presetFromSelection } from "./helpers";
import { PresetSongsNotice } from "./PresetSongsNotice";
import { editorHelp, fitNotice } from "./styles";
import type { FormatFitNoteProps } from "./types";

export function FormatFitNote({ selection, offered, availability, locked, copy, onChange }: FormatFitNoteProps) {
  const { t } = useTranslation("search");
  const fit = formatFitOf(selection, offered, availability);
  const allowOthers = locked ? null : (
    <Button
      size="sm"
      variant="outline"
      className="shrink-0"
      onClick={() => onChange({ ...selection, formatMatching: RequestMatchingMode.enum.flexible })}
    >
      {t(isLosslessActive(selection) ? "config.fit.allowLossy" : "config.fit.allowOther")}
    </Button>
  );

  if (fit?.kind === "blocked") {
    return (
      <Notice
        variant="warning"
        title={t("config.fit.blockedTitle", { sources: describeSources(fit.sources, t), format: fit.format })}
      >
        <div className={fitNotice()} data-cy="format-fit-blocked">
          <span>{t(BLOCKED_COPY_KEYS[locked ? "locked" : copy], { format: fit.format })}</span>
          {allowOthers}
        </div>
      </Notice>
    );
  }

  const presetFit = copy === "preset" ? presetFitOf(presetFromSelection(selection), availability) : null;
  if (presetFit?.kind === "songs") return <PresetSongsNotice fit={presetFit} action={allowOthers} />;
  if (fit === null) return null;

  const values = { sources: describeSources(fit.sources, t), format: fit.format };
  return (
    <p className={editorHelp()} data-cy="format-fit">
      {fit.kind === "native"
        ? t("config.fit.native", { ...values, native: fit.native })
        : t("config.fit.skipped", values)}
    </p>
  );
}
