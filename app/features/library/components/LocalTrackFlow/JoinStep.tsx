"use client";

import { Button } from "@components/ui/Button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@components/ui/Dialog";
import { Notice } from "@components/ui/Notice";
import { useJoinLocalTrack } from "@hooks/api";
import type { LocalJoinKeep } from "@hooks/api/queries/library/types";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { canCustomizeRequestsFE } from "@utils/authorization";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { joinMeta } from "../LibraryCard/helpers";
import { flowBody, flowFooter } from "../LibraryFileFlow/styles";
import { CopyTable } from "./CopyTable";
import { joinChoiceOf } from "./helpers";
import { joinActions } from "./styles";
import type { JoinStepProps } from "./types";

export function JoinStep({ item, preview, existing, onBack, onDone }: JoinStepProps) {
  const { t } = useTranslation("library");
  const { currentUser } = useAuthContext();
  const join = useJoinLocalTrack();
  const { song } = preview;
  const choice = joinChoiceOf(preview, canCustomizeRequestsFE(currentUser));

  const joinKeeping = (keep: LocalJoinKeep) =>
    join.mutate(
      { trackId: item.id, externalId: song.trackId, keep },
      {
        onSuccess: () => {
          toast.success(t("localTrack.join.joined", { title: song.title }));
          onDone();
        },
      }
    );

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t("localTrack.find.title")}</DialogTitle>
        <DialogDescription>{joinMeta([song.title, song.artist, song.albumName])}</DialogDescription>
      </DialogHeader>

      <div className={flowBody()}>
        <Notice variant="info" title={t("localTrack.join.title")}>
          {t("localTrack.join.body")}
        </Notice>
        <CopyTable caption={item.title} have={existing.copy} mine={preview.own} />
        {choice === "ask" ? (
          <Notice variant="warning" title={t("localTrack.join.askTitle")}>
            {t("localTrack.join.askBody")}
          </Notice>
        ) : null}
        {choice === "busy" ? (
          <Notice variant="warning" title={t("localTrack.join.busyTitle")}>
            {t("localTrack.join.busyBody")}
          </Notice>
        ) : null}
        {choice === "single" ? (
          <div className={joinActions()}>
            <Button variant="outline" size="sm" disabled={join.isPending} onClick={() => joinKeeping("new")}>
              {t("localTrack.join.joinThem")}
            </Button>
          </div>
        ) : null}
        {choice === "pick" ? (
          <div className={joinActions()} role="group" aria-label={t("dropImport.copy.groupAria")}>
            <Button variant="outline" size="sm" disabled={join.isPending} onClick={() => joinKeeping("old")}>
              {t("dropImport.copy.keepOld")}
            </Button>
            <Button variant="outline" size="sm" disabled={join.isPending} onClick={() => joinKeeping("new")}>
              {t("dropImport.copy.useNew")}
            </Button>
          </div>
        ) : null}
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
