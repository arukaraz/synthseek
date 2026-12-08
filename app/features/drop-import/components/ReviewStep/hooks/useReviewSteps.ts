"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  useAssignDropImportAlbumTrack,
  useConfirmDropImportBatch,
  useDiscardDropImportFile,
  useDiscardDropImportFiles,
  useDissolveDropImportAlbumGroup,
  useDropImportCoverUpload,
  useKeepDropImportOwnTags,
  useKeepDropImportTwin,
  useLeaveDropImportAlbumGroup,
  useMatchDropImportFile,
  useResolveDropImportCollision,
  useRestoreDropImportFile,
  useSaveDropImportOwnTags,
  useSetDropImportAlbumEdition,
  useSwapDropImportTwin,
  useUndoDropImport,
} from "@hooks/api";

import type { DropImportFile, DropImportOwnTags } from "../../../types";
import { albumKey, filledFromName, sameOwnTags } from "../helpers";
import type { ReviewSteps, UseReviewStepsArgs } from "../types";

export function useReviewSteps({ view, uploader, onRejected }: UseReviewStepsArgs): ReviewSteps {
  const { t } = useTranslation("library");
  const [note, setNote] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<ReadonlyMap<string, DropImportOwnTags>>(new Map());
  const [isAddingFiles, setIsAddingFiles] = useState(false);
  const match = useMatchDropImportFile();
  const saveOwn = useSaveDropImportOwnTags();
  const keepOwn = useKeepDropImportOwnTags();
  const discard = useDiscardDropImportFile();
  const discardMany = useDiscardDropImportFiles();
  const restore = useRestoreDropImportFile();
  const collision = useResolveDropImportCollision();
  const twinKeep = useKeepDropImportTwin();
  const twinSwap = useSwapDropImportTwin();
  const edition = useSetDropImportAlbumEdition();
  const assign = useAssignDropImportAlbumTrack();
  const leave = useLeaveDropImportAlbumGroup();
  const dissolve = useDissolveDropImportAlbumGroup();
  const confirm = useConfirmDropImportBatch();
  const undoStep = useUndoDropImport();
  const cover = useDropImportCoverUpload();
  const batchId = view.batch.id;

  const draftOf = (file: DropImportFile): DropImportOwnTags =>
    drafts.get(file.id) ?? file.own_tags ?? file.starting_tags;

  const setDraft = (file: DropImportFile, tags: DropImportOwnTags) =>
    setDrafts((held) => new Map(held).set(file.id, tags));

  const dropDrafts = (sent: readonly { file: DropImportFile; tags: DropImportOwnTags | null }[]) =>
    setDrafts((held) => {
      const next = new Map(held);
      for (const { file, tags } of sent) {
        if (tags === null || next.get(file.id) === tags) next.delete(file.id);
      }
      return next;
    });

  const saveTagsOf: ReviewSteps["saveTagsOf"] = (entries, doneNote) => {
    if (entries.length === 0) return;
    saveOwn.mutate(
      { batchId, files: entries.map(({ file, tags }) => ({ fileId: file.id, tags })) },
      {
        onSuccess: () => {
          setNote(doneNote);
          dropDrafts(entries);
        },
      }
    );
  };

  return {
    note,
    busy:
      match.isPending ||
      saveOwn.isPending ||
      keepOwn.isPending ||
      discard.isPending ||
      discardMany.isPending ||
      restore.isPending ||
      collision.isPending ||
      twinKeep.isPending ||
      twinSwap.isPending ||
      edition.isPending ||
      assign.isPending ||
      leave.isPending ||
      dissolve.isPending ||
      confirm.isPending ||
      undoStep.isPending ||
      cover.isUploading,
    draftOf,
    setDraft,
    saveTagsOf,
    pick: (file, candidate) => {
      view.stay();
      match.mutate(
        { fileId: file.id, externalId: candidate.trackId },
        {
          onSuccess: () => {
            setNote(t("dropImport.note.matched", { title: candidate.title }));
            view.setFindingId(null);
            dropDrafts([{ file, tags: null }]);
          },
        }
      );
    },
    saveTags: (file, tags) => {
      view.stay();
      setDraft(file, tags);
      saveTagsOf([{ file, tags }], t("dropImport.note.tagsSaved", { name: file.original_name }));
    },
    commitTags: (file, tags) => {
      const draft = tags ?? drafts.get(file.id);
      if (draft === undefined || file.own_tags === null || sameOwnTags(draft, file.own_tags)) return;
      if (tags !== undefined) setDraft(file, tags);
      saveTagsOf([{ file, tags: draft }], t("dropImport.note.tagsSaved", { name: file.original_name }));
    },
    fillFromName: (file) => {
      const tags = filledFromName(draftOf(file), file.original_name);
      setDraft(file, tags);
      if (file.own_tags === null) setNote(t("dropImport.note.filledFromName"));
      else saveTagsOf([{ file, tags }], t("dropImport.note.filledFromName"));
    },
    resetTags: (file) => {
      keepOwn.mutate(
        { batchId, fileIds: [file.id] },
        {
          onSuccess: () => {
            setNote(t("dropImport.note.tagsReset"));
            dropDrafts([{ file, tags: null }]);
          },
        }
      );
    },
    chooseCover: (file, image) => {
      const held = draftOf(file);
      void cover.upload(file.id, image).then((stored) => {
        if (!stored) return;
        const tags: DropImportOwnTags = { ...held, cover: "image" };
        setDraft(file, tags);
        if (file.own_tags !== null) {
          saveTagsOf([{ file, tags }], t("dropImport.note.tagsSaved", { name: file.original_name }));
        }
      });
    },
    keepChecked: () => {
      const fileIds = view.checked.map((file) => file.id);
      if (fileIds.length === 0) return;
      keepOwn.mutate(
        { batchId, fileIds },
        {
          onSuccess: () => {
            setNote(t("dropImport.note.keptMany", { count: fileIds.length }));
            view.showMulti(fileIds);
          },
        }
      );
    },
    leaveOut: (file) => {
      view.stay();
      discard.mutate(
        { fileId: file.id },
        { onSuccess: () => setNote(t("dropImport.note.leftOut", { name: file.original_name })) }
      );
    },
    leaveOutMany: (files) => {
      const fileIds = files.map((file) => file.id);
      if (fileIds.length === 0) return;
      view.stay();
      discardMany.mutate(
        { batchId, fileIds },
        { onSuccess: () => setNote(t("dropImport.note.leftOutMany", { count: fileIds.length })) }
      );
    },
    leaveOutChecked: () => {
      const fileIds = view.checked.map((file) => file.id);
      if (fileIds.length === 0) return;
      view.clearChecked();
      view.stay();
      discardMany.mutate(
        { batchId, fileIds },
        { onSuccess: () => setNote(t("dropImport.note.leftOutMany", { count: fileIds.length })) }
      );
    },
    putBack: (file) => {
      view.follow(file.id);
      restore.mutate(
        { fileId: file.id },
        { onSuccess: () => setNote(t("dropImport.note.putBack", { name: file.original_name })) }
      );
    },
    swapTwin: (leftOut) => {
      view.follow(leftOut.id);
      twinSwap.mutate(
        { fileId: leftOut.id },
        { onSuccess: () => setNote(t("dropImport.note.using", { name: leftOut.original_name })) }
      );
    },
    keepTwin: (file) => {
      view.stay();
      twinKeep.mutate(
        { fileId: file.id },
        { onSuccess: () => setNote(t("dropImport.note.adding", { name: file.original_name })) }
      );
    },
    resolveCopy: (file, choice) => {
      view.stay();
      collision.mutate(
        { fileId: file.id, choice },
        {
          onSuccess: () => setNote(t(choice === "mine" ? "dropImport.note.replacesCopy" : "dropImport.note.keptCopy")),
        }
      );
    },
    setEdition: (albumId, editionId) => {
      edition.mutate(
        { batchId, albumId, editionId },
        {
          onSuccess: () => {
            setNote(t("dropImport.note.editionChanged"));
            view.follow(albumKey(editionId));
          },
        }
      );
    },
    assignTrack: (file, trackId) => assign.mutate({ fileId: file.id, trackId }),
    leaveAlbum: (file) => {
      view.follow(file.id);
      leave.mutate({ fileId: file.id }, { onSuccess: () => setNote(t("dropImport.note.leftAlbum")) });
    },
    dissolveAlbum: (albumId) => {
      dissolve.mutate(
        { batchId, albumId },
        {
          onSuccess: () => {
            setNote(t("dropImport.note.albumDissolved"));
            view.setTab("identified");
          },
        }
      );
    },
    add: () => {
      view.clearChecked();
      view.stay();
      setNote(null);
      confirm.mutate({ batchId });
    },
    undo: () => {
      view.clearChecked();
      view.setFindingId(null);
      undoStep.mutate(
        { batchId },
        {
          onSuccess: () => {
            setNote(t("dropImport.note.undone"));
            setDrafts(new Map());
          },
        }
      );
    },
    addFiles: (files) => {
      if (files.length === 0) return;
      const before = view.batch.total_files;
      setIsAddingFiles(true);
      void uploader.upload(files, batchId).then((outcome) => {
        setIsAddingFiles(false);
        onRejected(outcome.rejected);
        if (outcome.ok) setNote(t("dropImport.note.filesAdded", { count: Math.max(outcome.totalFiles - before, 0) }));
      });
    },
    isAddingFiles,
  };
}
