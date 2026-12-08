"use client";

import { Copy, Info, Undo2 } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { Notice } from "@components/ui/Notice";

import { qualityText } from "../../helpers";
import { FileHead } from "./FileHead";
import { songTitleOf } from "./helpers";
import { actions } from "./styles";
import type { LeftOutDetailProps } from "./types";

export function LeftOutDetail({ file, desk, reason }: LeftOutDetailProps) {
  const { t } = useTranslation("library");
  const kept = file.twin_of === null ? null : (desk.model.byId.get(file.twin_of) ?? null);

  if (reason === "copy" && kept !== null) {
    return (
      <>
        <FileHead file={file} />
        <Notice variant="info" icon={Copy} title={t("dropImport.out.copyTitle", { title: songTitleOf(file) })}>
          <span>
            <Trans
              t={t}
              i18nKey={kept.need === null ? "dropImport.out.copyAdding" : "dropImport.out.copyKept"}
              values={{
                name: kept.file.original_name,
                quality: qualityText(kept.file.facts?.quality ?? null, t("dropImport.quality.unknown")),
              }}
              components={{ b: <b /> }}
            />
          </span>
        </Notice>
        <div className={actions()}>
          <Button variant="secondary" size="sm" disabled={desk.busy} onClick={() => desk.swapTwin(file)}>
            {t("dropImport.out.useThis")}
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <FileHead file={file} />
      <Notice variant="info" icon={Info} title={t("dropImport.out.youTitle")}>
        {t("dropImport.out.youBody")}
      </Notice>
      {file.restorable ? (
        <div className={actions()}>
          <Button variant="secondary" size="sm" disabled={desk.busy} onClick={() => desk.putBack(file)}>
            <Undo2 aria-hidden />
            {t("dropImport.out.putBack")}
          </Button>
        </div>
      ) : null}
    </>
  );
}
