"use client";

import { useSaveLibrarySourceChanges } from "@hooks/api/mutations/library-source/useSaveLibrarySourceChanges";
import { usePreviewPlaylistFromLink } from "@hooks/api/mutations/library-source/usePreviewPlaylistFromLink";
import type { LibrarySourceDescription } from "@hooks/api/queries/library-source/types";
import { buildDockItems, dismissDockJob, seedDockJob } from "@hooks/api/subscriptions";
import { resolveFriendlyError, type FriendlyError } from "@modules/errors";
import { announce } from "@utils/announcer";
import { generateUuid } from "@utils/uuid";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { LinkImportStage } from "../types";

export function usePlaylistLinkImport(source: LibrarySourceDescription, onClose: () => void) {
  const { t } = useTranslation("library");
  const preview = usePreviewPlaylistFromLink();
  const save = useSaveLibrarySourceChanges(source.name);
  const [link, setLink] = useState("");
  const [stage, setStage] = useState<LinkImportStage>({ kind: "idle" });
  const [failure, setFailure] = useState<FriendlyError | null>(null);
  const [syncEnabled, setSyncEnabled] = useState(false);
  const shown = useRef(true);

  useEffect(() => {
    shown.current = true;
    return () => {
      shown.current = false;
    };
  }, []);

  const changeLink = (next: string) => {
    setLink(next);
    setFailure(null);
  };

  const load = () => {
    const trimmed = link.trim();
    if (trimmed === "") return;
    setFailure(null);
    setStage({ kind: "reading" });
    announce(t("librarySource.linkImport.reading"));
    preview
      .mutateAsync({ provider: source.provider, link: trimmed })
      .then((loaded) => {
        if (!shown.current) return;
        setStage({ kind: "loaded", preview: loaded });
        setSyncEnabled(loaded.item.syncEnabled);
        announce(t("librarySource.linkImport.loaded", { name: loaded.item.name, count: loaded.item.totalTracks }));
      })
      .catch((caught: unknown) => {
        if (!shown.current) return;
        setStage({ kind: "idle" });
        setFailure(resolveFriendlyError(caught));
      });
  };

  const importPlaylist = () => {
    if (stage.kind !== "loaded") return;
    const { item } = stage.preview;
    const jobId = generateUuid();
    seedDockJob({
      id: jobId,
      kind: "link-import",
      provider: source.provider,
      items: buildDockItems([{ key: item.id, name: item.name, tracks: { processed: 0, total: item.totalTracks } }]),
      status: "running",
    });
    onClose();
    save
      .mutateAsync({
        provider: source.provider,
        jobId,
        toImport: [{ id: item.id, type: item.type, syncEnabled }],
      })
      .catch(() => dismissDockJob(jobId));
  };

  const saveSync = () => {
    if (stage.kind !== "loaded" || stage.preview.item.localId === null) return;
    save.mutate(
      {
        provider: source.provider,
        jobId: generateUuid(),
        toToggleSync: [{ localId: stage.preview.item.localId, syncEnabled }],
      },
      { onSuccess: onClose }
    );
  };

  return {
    link,
    changeLink,
    stage,
    failure,
    syncEnabled,
    setSyncEnabled,
    load,
    importPlaylist,
    saveSync,
    saving: save.isPending,
  };
}
