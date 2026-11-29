"use client";

import { DialogDescription, DialogTitle } from "@components/ui/Dialog";
import { useTranslation } from "react-i18next";

import { readInFull, syncChanged } from "../helpers";
import { usePlaylistLinkImport } from "../hooks/usePlaylistLinkImport";
import { modalBody, modalDescription, modalHeader, modalTitle } from "../styles";
import type { LinkImportPanelProps } from "../types";
import { LinkForm } from "./LinkForm";
import { LinkImportFooter } from "./LinkImportFooter";
import { PreviewIdle } from "./PreviewIdle";
import { PreviewLoaded } from "./PreviewLoaded";
import { PreviewReading } from "./PreviewReading";

export function LinkImportPanel({ source, onClose }: LinkImportPanelProps) {
  const { t } = useTranslation(["library", "common"]);
  const flow = usePlaylistLinkImport(source, onClose);
  const loaded = flow.stage.kind === "loaded" ? flow.stage.preview : null;
  const changesSync = loaded !== null && loaded.item.imported;
  const confirmLabel =
    loaded === null
      ? t("librarySource.linkImport.import")
      : changesSync
        ? t("common:save")
        : readInFull(loaded)
          ? t("librarySource.linkImport.importSongs", { count: loaded.item.totalTracks })
          : t("librarySource.linkImport.importPlaylist");
  const confirmDisabled = loaded === null || flow.saving || (changesSync && !syncChanged(loaded, flow.syncEnabled));

  return (
    <div className={modalBody()}>
      <div className={modalHeader()}>
        <DialogTitle className={modalTitle()}>
          {t("librarySource.linkImport.title", { provider: source.name })}
        </DialogTitle>
        <DialogDescription className={modalDescription()}>
          {t("librarySource.linkImport.description")}
        </DialogDescription>
      </div>
      <LinkForm
        providerName={source.name}
        link={flow.link}
        reading={flow.stage.kind === "reading"}
        failure={flow.failure}
        onLinkChange={flow.changeLink}
        onSubmit={flow.load}
      />
      {flow.stage.kind === "idle" ? <PreviewIdle /> : null}
      {flow.stage.kind === "reading" ? <PreviewReading /> : null}
      {loaded !== null ? (
        <PreviewLoaded
          preview={loaded}
          providerName={source.name}
          syncEnabled={flow.syncEnabled}
          onSyncChange={flow.setSyncEnabled}
        />
      ) : null}
      <LinkImportFooter
        confirmLabel={confirmLabel}
        confirmDisabled={confirmDisabled}
        onCancel={onClose}
        onConfirm={changesSync ? flow.saveSync : flow.importPlaylist}
      />
    </div>
  );
}
