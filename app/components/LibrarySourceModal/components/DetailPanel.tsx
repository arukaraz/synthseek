"use client";

import { Notice } from "@components/ui/Notice";
import { useLibrarySourceItemDetail } from "@hooks/api/queries/library-source/useLibrarySourceItemDetail";
import { resolveFriendlyError } from "@modules/errors";
import { cn } from "@utils/cn";
import { useTranslation } from "react-i18next";

import { bylineOf, importLocked } from "../helpers";
import { detailLoading, detailPane, detailSection, failureBody } from "../styles";

import { DetailEmptyState } from "./DetailEmptyState";
import { DetailHero } from "./DetailHero";
import { DetailMetadata } from "./DetailMetadata";
import { DetailSyncConfig } from "./DetailSyncConfig";
import { DetailTracklist } from "./DetailTracklist";
import type { DetailPanelProps } from "./types";

export function DetailPanel({ provider, providerName, focusedItem, draft, onBack }: DetailPanelProps) {
  const { t } = useTranslation("library");
  const detail = useLibrarySourceItemDetail(
    provider,
    focusedItem?.id ?? null,
    focusedItem?.type ?? null,
    focusedItem !== null && !focusedItem.contentsWithheld
  );

  if (!focusedItem) {
    return (
      <div className={cn(detailPane(), "hidden md:flex")}>
        <DetailEmptyState />
      </div>
    );
  }

  const handleBack = onBack ?? (() => draft.setFocus(null));
  const shown = detail.data !== undefined && !detail.data.contentsWithheld ? detail.data : null;
  const withheld = focusedItem.contentsWithheld || detail.data?.contentsWithheld === true;
  const locked = importLocked({ ...focusedItem, contentsWithheld: withheld });
  const importedTarget = draft.selectors.targetImported(focusedItem);
  const selection = locked
    ? null
    : {
        imported: focusedItem.imported,
        target: importedTarget,
        onToggle: () => draft.toggleImport(focusedItem),
      };
  const syncConfig =
    focusedItem.type !== "album" && importedTarget ? (
      <DetailSyncConfig
        itemType={focusedItem.type}
        syncEnabled={draft.selectors.targetSyncEnabled(focusedItem)}
        onToggle={() => draft.toggleSync(focusedItem)}
      />
    ) : null;
  const failure = detail.isError && !detail.data ? resolveFriendlyError(detail.error) : null;

  if (withheld || failure !== null) {
    return (
      <div className={detailPane()}>
        <DetailHero
          providerName={providerName}
          itemType={focusedItem.type}
          selection={selection}
          externalUrl={focusedItem.externalUrl}
          name={focusedItem.name}
          crumb={t(`librarySource.type.${focusedItem.type}`)}
          byline={bylineOf(
            focusedItem.subtitle,
            t("librarySource.detail.tracksByline", { count: focusedItem.totalTracks })
          )}
          image={focusedItem.image}
          onBack={handleBack}
        />
        <div className={detailSection()}>
          {failure !== null ? (
            <Notice variant="danger" title={failure.title}>
              {failure.description ? <p className={failureBody()}>{failure.description}</p> : null}
            </Notice>
          ) : (
            <Notice variant="info" title={t("librarySource.withheld.title", { provider: providerName })}>
              {t(locked ? "librarySource.withheld.body" : "librarySource.withheld.bodyImported", {
                provider: providerName,
              })}
            </Notice>
          )}
        </div>
        {syncConfig}
      </div>
    );
  }

  if (shown === null) {
    return (
      <div className={detailPane()}>
        <div className={detailLoading()}>{t("librarySource.detail.loading")}</div>
      </div>
    );
  }

  const d = shown;

  return (
    <div className={detailPane()}>
      <DetailHero
        providerName={providerName}
        itemType={d.type}
        selection={selection}
        externalUrl={d.externalUrl}
        name={d.name}
        crumb={d.crumb}
        byline={bylineOf(d.subtitle, t("librarySource.detail.tracksByline", { count: d.totalTracks }))}
        image={d.image}
        onBack={handleBack}
      />
      {syncConfig}
      <DetailMetadata sourceId={d.sourceId} released={d.released} label={d.label} lastSyncedAt={d.lastSyncedAt} />
      <DetailTracklist
        totalTracks={d.totalTracks}
        preview={d.trackPreview}
        externalUrl={d.externalUrl}
        hasMore={d.hasMore}
      />
    </div>
  );
}
