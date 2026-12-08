"use client";

import { useTranslation } from "react-i18next";

import { chip } from "@features/unidentified-files/styles";

import type { SignalChipsProps } from "./types";

export function SignalChips({ file }: SignalChipsProps) {
  const { t } = useTranslation("library");
  const by = file.identified_by;

  if (by === "user") return <span className={chip({ tone: "ok" })}>{t("dropImport.signal.picked")}</span>;
  if (by !== "both" && by !== "tags" && by !== "sound") return null;

  return (
    <>
      <span className={chip({ tone: by === "sound" ? "neutral" : "ok" })}>
        {t(by === "sound" ? "dropImport.signal.noTags" : "dropImport.signal.tagsAgree")}
      </span>
      <span className={chip({ tone: by === "tags" ? "neutral" : "ok" })}>
        {t(by === "tags" ? "dropImport.signal.soundUnknown" : "dropImport.signal.soundAgrees")}
      </span>
    </>
  );
}
