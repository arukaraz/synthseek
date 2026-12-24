"use client";

import { NewPlaylistWorkshop, WorkshopSurface, playlistLibraryTarget } from "@features/content-detail";
import { useContentRequestFlow } from "@features/search/components/ContentRequestFlow";
import { useTranslation } from "react-i18next";

import type { NewPlaylistFlowProps } from "../types";

export function NewPlaylistFlow({ request, onClose }: NewPlaylistFlowProps) {
  const { t } = useTranslation("contentDetail");
  const { openForTarget } = useContentRequestFlow();

  if (!request) return null;

  return (
    <WorkshopSurface open name={t("workshop.newName")} onExit={onClose}>
      <NewPlaylistWorkshop
        sourceId={request.sourceId}
        onExit={onClose}
        onClose={onClose}
        onCreated={({ id, name }) => {
          onClose();
          openForTarget({ ...playlistLibraryTarget({ id, name, cover: null }), openWorkshop: true });
        }}
      />
    </WorkshopSurface>
  );
}
