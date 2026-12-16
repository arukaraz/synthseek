"use client";

import { Check, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@components/ui/Dialog";
import { Notice } from "@components/ui/Notice";
import { Spinner } from "@components/ui/Spinner";
import { mappingTable, resultList } from "@features/unidentified-files/styles";
import { useChangeAlbumEdition } from "@hooks/api/mutations/library/useChangeAlbumEdition";
import { useAlbumEditionOptions } from "@hooks/api/queries/useAlbumEditions";

import { EditionFileRow } from "./EditionFileRow";
import { EditionLoadFailure } from "./EditionLoadFailure";
import { EditionOptionRow } from "./EditionOptionRow";
import { canUseEdition, filesOffEdition, pickedEdition } from "./helpers";
import { changeDialog, dialogBody, dialogFooter, loadingBox, sectionLabel } from "./styles";
import type { ChangeEditionDialogProps } from "./types";

export function ChangeEditionDialog({ albumId, onClose }: ChangeEditionDialogProps) {
  const { t } = useTranslation(["library", "common"]);
  const editions = useAlbumEditionOptions(albumId);
  const change = useChangeAlbumEdition();
  const [pickedId, setPickedId] = useState<string | null>(null);

  const options = editions.data ?? [];
  const picked = pickedEdition(options, pickedId);
  const off = picked === null ? 0 : filesOffEdition(picked);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className={changeDialog()}>
        <DialogHeader>
          <DialogTitle>{t("library:editionDialog.title")}</DialogTitle>
          <DialogDescription>{t("library:editionDialog.description")}</DialogDescription>
        </DialogHeader>

        <div className={dialogBody()}>
          {editions.isError ? (
            <EditionLoadFailure error={editions.error} onRetry={() => void editions.refetch()} />
          ) : editions.isLoading ? (
            <div className={loadingBox()}>
              <Spinner size="sm" label={t("library:editionDialog.loading")} />
            </div>
          ) : options.length === 0 ? (
            <Notice variant="info" title={t("library:editionDialog.empty")} />
          ) : (
            <>
              <div className={sectionLabel()}>{t("library:dropImport.album.whichEdition")}</div>
              <div className={resultList()}>
                {options.map((option) => (
                  <EditionOptionRow
                    key={option.externalId}
                    option={option}
                    picked={option.externalId === picked?.externalId}
                    disabled={change.isPending}
                    onPick={() => setPickedId(option.externalId)}
                  />
                ))}
              </div>

              {off > 0 ? (
                <Notice
                  variant="warning"
                  icon={TriangleAlert}
                  title={t("library:editionDialog.notOnEdition", { count: off })}
                >
                  <span>{t("library:editionDialog.staysAsExtra", { count: off })}</span>
                </Notice>
              ) : null}

              {picked === null ? null : (
                <>
                  <div className={sectionLabel()}>{t("library:dropImport.album.yourFiles")}</div>
                  <div className={mappingTable()}>
                    {picked.files.map((file) => (
                      <EditionFileRow key={file.trackId} file={file} />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <DialogFooter className={dialogFooter()}>
          <Button variant="ghost" onClick={onClose}>
            {t("common:cancel")}
          </Button>
          <Button
            disabled={!canUseEdition(picked, change.isPending)}
            aria-busy={change.isPending}
            onClick={() => {
              if (picked === null) return;
              change.mutate(
                { albumId, externalId: picked.externalId },
                {
                  onSuccess: (result) => {
                    if (result.outcome === "changed") onClose();
                  },
                }
              );
            }}
          >
            <Check aria-hidden />
            {t("library:editionDialog.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
