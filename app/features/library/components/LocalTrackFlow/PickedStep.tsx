"use client";

import { Button } from "@components/ui/Button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@components/ui/Dialog";
import { InlineError } from "@components/ui/InlineError";
import { Spinner } from "@components/ui/Spinner";
import { useLocalLinkPreview } from "@hooks/api";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

import { joinMeta } from "../LibraryCard/helpers";
import { flowBody, flowFooter } from "../LibraryFileFlow/styles";
import { JoinStep } from "./JoinStep";
import { LinkStep } from "./LinkStep";
import { stepBusy } from "./styles";
import type { PickedStepProps } from "./types";

export function PickedStep({ item, picked, onBack, onDone }: PickedStepProps) {
  const { t } = useTranslation("library");
  const preview = useLocalLinkPreview(item.id, picked.trackId);

  if (preview.data !== undefined) {
    const { existing } = preview.data;
    return existing === null ? (
      <LinkStep item={item} preview={preview.data} onBack={onBack} onDone={onDone} />
    ) : (
      <JoinStep item={item} preview={preview.data} existing={existing} onBack={onBack} onDone={onDone} />
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t("localTrack.find.title")}</DialogTitle>
        <DialogDescription>{joinMeta([picked.title, picked.artist, picked.albumName])}</DialogDescription>
      </DialogHeader>

      <div className={flowBody()}>
        {preview.isError ? (
          <InlineError error={preview.error} />
        ) : (
          <div className={stepBusy()}>
            <Spinner size="sm" />
          </div>
        )}
      </div>

      <DialogFooter className={flowFooter()}>
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft aria-hidden />
          {t("localTrack.find.back")}
        </Button>
      </DialogFooter>
    </>
  );
}
