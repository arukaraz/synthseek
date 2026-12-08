"use client";

import { Button } from "@components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@components/ui/Dialog";
import { InlineError } from "@components/ui/InlineError";
import { Spinner } from "@components/ui/Spinner";
import { OwnTagsEditor } from "@features/drop-import/components/ReviewStep/OwnTagsEditor";
import { ownTagsComplete } from "@features/drop-import/helpers";
import { detailsHint } from "@features/drop-import/styles";
import { useEditLocalTags, useLocalCoverUpload, useLocalTrackTags } from "@hooks/api";
import type { LocalTrackTags } from "@hooks/api/queries/library/types";
import { Save } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { flowBody, flowFooter } from "../LibraryFileFlow/styles";
import { TAGS_ID_PREFIX } from "./constants";
import { localDialog, stepBusy } from "./styles";
import type { LocalDialogProps } from "./types";

export function EditTagsDialog({ item, onClose }: LocalDialogProps) {
  const { t } = useTranslation(["library", "common"]);
  const loaded = useLocalTrackTags(item.id);
  const editTags = useEditLocalTags();
  const cover = useLocalCoverUpload();
  const [draft, setDraft] = useState<LocalTrackTags | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const tags = draft ?? loaded.data?.tags ?? null;
  const busy = editTags.isPending || cover.isUploading;
  const complete = tags !== null && ownTagsComplete(tags);

  const finish = async () => {
    if (image !== null && !(await cover.upload(item.id, image))) return;
    toast.success(t("library:localTrack.tags.saved"));
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className={localDialog()}>
        <DialogHeader>
          <DialogTitle>{t("library:localTrack.tags.title")}</DialogTitle>
          <DialogDescription>{loaded.data?.fileName ?? item.title}</DialogDescription>
        </DialogHeader>

        <div className={flowBody()}>
          {tags === null ? (
            loaded.isError ? (
              <InlineError error={loaded.error} />
            ) : (
              <div className={stepBusy()}>
                <Spinner size="sm" />
              </div>
            )
          ) : (
            <>
              <OwnTagsEditor
                caption={item.title}
                hasFileCover={loaded.data?.tags.cover === "file"}
                tags={tags}
                idPrefix={`${TAGS_ID_PREFIX}-${item.id}`}
                disabled={busy}
                onChange={(next) => {
                  setDraft(next);
                  if (next.cover !== "image") setImage(null);
                }}
                onCover={(chosen) => {
                  setImage(chosen);
                  setDraft({ ...tags, cover: "image" });
                }}
              />
              {complete ? null : <p className={detailsHint()}>{t("library:localTrack.tags.needs")}</p>}
            </>
          )}
        </div>

        <DialogFooter className={flowFooter()}>
          <Button variant="ghost" onClick={onClose}>
            {t("common:cancel")}
          </Button>
          <Button
            disabled={tags === null || !complete || busy}
            aria-busy={busy}
            onClick={() => {
              if (tags === null) return;
              editTags.mutate({ trackId: item.id, tags }, { onSuccess: () => void finish() });
            }}
          >
            <Save aria-hidden />
            {t("library:localTrack.tags.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
