"use client";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@components/ui/Dialog";
import { InlineError } from "@components/ui/InlineError";
import { useSaveLibrarySourceChanges } from "@hooks/api/mutations/library-source/useSaveLibrarySourceChanges";
import { buildDockItems, seedDockJob } from "@hooks/api/subscriptions";
import { useInvalidateLibrarySources } from "@hooks/api/queries/library-source/useInvalidateLibrarySources";
import { useLibrarySourceItems } from "@hooks/api/queries/library-source/useLibrarySourceItems";
import { useLibrarySources } from "@hooks/api/queries/library-source/useLibrarySources";
import { useLibrarySubscription } from "@hooks/api/queries/library-source/useLibrarySubscription";
import { useShortcutGate } from "@hooks/ui/useShortcutGate";
import { emitFriendlyToast, extractAppCode, resolveFriendlyError } from "@modules/errors";
import { generateUuid } from "@utils/uuid";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { ModalBottombar } from "./components/ModalBottombar";
import { ModalToolbar } from "./components/ModalToolbar";
import { ModalTopbar } from "./components/ModalTopbar";
import { MasterTable } from "./components/MasterTable";
import { DetailPanel } from "./components/DetailPanel";
import { SelectionBulkBar } from "./components/SelectionBulkBar";
import { ConnectPrompt } from "./components/ConnectPrompt";
import { PlaylistLinkField } from "./components/PlaylistLinkField";
import { PROVIDER_ERROR_CATEGORY } from "./constants";
import {
  aggregateToggleState,
  importLocked,
  itemsWithLinked,
  modalLayoutOf,
  resolveToggleTarget,
  withLinkedItem,
} from "./helpers";
import { useFilteredItems } from "./hooks/useFilteredItems";
import { useLibraryDraftState } from "./hooks/useLibraryDraftState";
import { detailPaneWrapper, linkPromptBody, modalGrid, modalRoot, split } from "./styles";
import type { LibraryFilter, LibraryItem, LibraryItemType, LibrarySort, LibrarySourceModalProps } from "./types";

export function LibrarySourceModal({ provider, open, onOpenChange }: LibrarySourceModalProps) {
  const { t } = useTranslation("library");
  const sources = useLibrarySources(open);
  const source = sources.data?.find((candidate) => candidate.provider === provider);
  const providerName = source?.name ?? "";
  const connected = source?.connected ?? false;
  const items = useLibrarySourceItems(provider, open && connected);
  const subscription = useLibrarySubscription(provider);
  const save = useSaveLibrarySourceChanges(providerName);
  const invalidateSources = useInvalidateLibrarySources();

  const reauthNeeded = items.isError && extractAppCode(items.error) === "LIBRARY_SOURCE_REAUTH_REQUIRED";
  const linksAccepted = source?.capabilities.playlistLinks.accepted ?? false;
  const showList = source !== undefined && connected && !reauthNeeded;
  const showLinkOnly = source !== undefined && !showList && linksAccepted;
  const [linkedItems, setLinkedItems] = useState<LibraryItem[]>([]);

  useEffect(() => {
    if (!items.isError) return;
    if (reauthNeeded) {
      emitFriendlyToast(resolveFriendlyError(items.error));
      invalidateSources();
      return;
    }
    emitFriendlyToast(
      resolveFriendlyError(items.error, {
        category: PROVIDER_ERROR_CATEGORY[provider],
        fallback: {
          title: t("librarySource.loadFailed.title", { provider: providerName }),
          description: t("librarySource.loadFailed.description"),
        },
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.error, reauthNeeded]);

  const initialWatch = useMemo(
    () => ({
      playlists: subscription.data?.watch_new_playlists ?? false,
      savedAlbums: subscription.data?.watch_saved_albums ?? false,
    }),
    [subscription.data]
  );

  const draft = useLibraryDraftState(initialWatch);
  const [download, setDownload] = useState(true);

  useEffect(() => {
    if (!open) return;
    draft.reset(initialWatch);
    setDownload(true);
    setLinkedItems([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [sort, setSort] = useState<LibrarySort>("type");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");
  const [search, setSearch] = useState("");

  const listedItems = useMemo(() => (showList ? (items.data ?? []) : []), [showList, items.data]);
  const sourceItems = useMemo(() => itemsWithLinked(linkedItems, listedItems), [linkedItems, listedItems]);
  const filteredItems = useFilteredItems({ items: sourceItems, filter, sort, direction, search });
  const visibleItems = showList ? filteredItems : sourceItems;
  const focusedItem = useMemo(
    () => sourceItems.find((i) => i.id === draft.state.focusedId) ?? null,
    [sourceItems, draft.state.focusedId]
  );

  const { setFocus, toggleSelect } = draft;
  const focusedId = draft.state.focusedId;
  const focusedLocked = focusedItem !== null && importLocked(focusedItem);
  const allows = useShortcutGate();

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      if (visibleItems.length === 0) return;
      const currentIdx = focusedId ? visibleItems.findIndex((i) => i.id === focusedId) : -1;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        const nextIdx = currentIdx < 0 ? 0 : Math.min(currentIdx + 1, visibleItems.length - 1);
        setFocus(visibleItems[nextIdx].id);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const nextIdx = currentIdx < 0 ? 0 : Math.max(currentIdx - 1, 0);
        setFocus(visibleItems[nextIdx].id);
      } else if ((e.key === " " || e.code === "Space") && allows(e)) {
        if (focusedId) {
          e.preventDefault();
          if (!focusedLocked) toggleSelect(focusedId);
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, visibleItems, focusedId, focusedLocked, setFocus, toggleSelect, allows]);

  useEffect(() => {
    if (!focusedId) return;
    const row = document.querySelector<HTMLElement>(`[data-master-row-id="${focusedId}"]`);
    row?.scrollIntoView({ block: "nearest" });
  }, [focusedId]);

  const totalRows = sourceItems.length;
  const totalTracks = sourceItems.reduce((s, i) => s + i.totalTracks, 0);

  const hasChanges = useMemo(() => {
    if (draft.state.importOverrides.size > 0) return true;
    if (draft.state.syncOverrides.size > 0) return true;
    if (
      draft.state.autoWatch.playlists !== initialWatch.playlists ||
      draft.state.autoWatch.savedAlbums !== initialWatch.savedAlbums
    ) {
      return true;
    }
    return false;
  }, [draft.state, initialWatch]);

  const selectedItems = useMemo(
    () => sourceItems.filter((item) => draft.state.selectedIds.has(item.id)),
    [sourceItems, draft.state.selectedIds]
  );
  const selectedPlaylists = useMemo(() => selectedItems.filter((item) => item.type === "playlist"), [selectedItems]);
  const hasPlaylists = selectedPlaylists.length > 0;
  const isMixedType = hasPlaylists && selectedPlaylists.length < selectedItems.length;

  const syncState = useMemo(
    () => aggregateToggleState(selectedPlaylists.map((item) => draft.selectors.targetSyncEnabled(item))),
    [selectedPlaylists, draft.selectors]
  );
  const importState = useMemo(
    () => aggregateToggleState(selectedItems.map((item) => draft.selectors.targetImported(item))),
    [selectedItems, draft.selectors]
  );

  const handleActivateSync = () => {
    draft.setSyncForItems(selectedPlaylists, resolveToggleTarget(syncState));
  };

  const handleActivateImport = () => {
    const target = resolveToggleTarget(importState);
    draft.setImportForItems(selectedItems, target);
    if (!target) draft.setSyncForItems(selectedItems, false);
  };

  const handleLoaded = (item: LibraryItem) => {
    if (!listedItems.some((candidate) => candidate.id === item.id)) {
      setLinkedItems((current) => withLinkedItem(current, item));
    }
    if (!item.imported) draft.setImportForItems([item], true);
    setFocus(item.id);
  };

  const handleSave = async () => {
    const toImport: Array<{ id: string; type: LibraryItemType; syncEnabled: boolean }> = [];
    const toToggleSync: Array<{ localId: string; syncEnabled: boolean }> = [];

    for (const item of sourceItems) {
      const targetImport = draft.selectors.targetImported(item);
      const targetSync = draft.selectors.targetSyncEnabled(item);

      if (!item.imported && targetImport) {
        toImport.push({ id: item.id, type: item.type, syncEnabled: targetSync });
      } else if (item.imported && targetSync !== item.syncEnabled && item.localId) {
        toToggleSync.push({ localId: item.localId, syncEnabled: targetSync });
      }
    }

    const subscriptionChanged =
      draft.state.autoWatch.playlists !== initialWatch.playlists ||
      draft.state.autoWatch.savedAlbums !== initialWatch.savedAlbums;

    const jobId = generateUuid();

    if (toImport.length > 0) {
      const nameById = new Map(sourceItems.map((item) => [item.id, item.name]));
      seedDockJob({
        id: jobId,
        kind: "library-import",
        provider,
        items: buildDockItems(toImport.map((item) => ({ key: item.id, name: nameById.get(item.id) ?? item.id }))),
        status: "running",
      });
    }

    await save.mutateAsync({
      provider,
      jobId,
      toImport,
      toToggleSync,
      download,
      subscription: subscriptionChanged
        ? {
            watch_new_playlists: draft.state.autoWatch.playlists,
            watch_saved_albums: draft.state.autoWatch.savedAlbums,
          }
        : undefined,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={modalRoot()}
        onEscapeKeyDown={(e) => {
          if (focusedId) {
            e.preventDefault();
            setFocus(null);
          }
        }}
      >
        <DialogTitle className="sr-only">{t("librarySource.dialog.title", { provider: providerName })}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("librarySource.dialog.description", { provider: providerName })}
        </DialogDescription>
        {source && (showList || showLinkOnly) ? (
          <div className={modalGrid({ layout: modalLayoutOf(showList, linksAccepted, linkedItems.length) })}>
            <ModalTopbar provider={provider} name={providerName} />
            {linksAccepted ? <PlaylistLinkField source={source} connected={showList} onLoaded={handleLoaded} /> : null}
            {showList ? (
              <ModalToolbar
                providerName={providerName}
                itemTypes={source.capabilities.itemTypes}
                watch={source.capabilities.watch}
                filter={filter}
                onFilterChange={setFilter}
                sort={sort}
                onSortChange={setSort}
                direction={direction}
                onDirectionChange={setDirection}
                search={search}
                onSearchChange={setSearch}
                autoWatch={draft.state.autoWatch}
                onWatchChange={draft.setWatch}
              />
            ) : null}
            {showList || linkedItems.length > 0 ? (
              <>
                <div className={split()}>
                  <MasterTable
                    items={visibleItems}
                    isLoading={items.isLoading}
                    draft={draft}
                    hiddenOnMobile={Boolean(focusedItem)}
                    selectionBar={
                      draft.state.selectedIds.size > 0 ? (
                        <SelectionBulkBar
                          selectedCount={draft.state.selectedIds.size}
                          syncState={syncState}
                          importState={importState}
                          hasPlaylists={hasPlaylists}
                          isMixedType={isMixedType}
                          onActivateSync={handleActivateSync}
                          onActivateImport={handleActivateImport}
                          onClear={draft.clearSelection}
                          disabled={save.isPending}
                        />
                      ) : null
                    }
                    footer={showList ? undefined : <ConnectPrompt source={source} expired={reauthNeeded} inline />}
                  />
                  <div className={detailPaneWrapper({ hiddenOnMobile: !focusedItem })}>
                    <DetailPanel
                      provider={provider}
                      providerName={providerName}
                      focusedItem={focusedItem}
                      draft={draft}
                      onBack={() => draft.setFocus(null)}
                    />
                  </div>
                </div>
                <div>
                  <InlineError error={save.error} className="px-4 py-2" />
                  <ModalBottombar
                    download={
                      source.capabilities.streamsAudio
                        ? { enabled: download, onChange: setDownload, providerName }
                        : null
                    }
                    totalRows={totalRows}
                    totalTracks={totalTracks}
                    onSave={handleSave}
                    onCancel={() => onOpenChange(false)}
                    isSaving={save.isPending}
                    hasChanges={hasChanges}
                    onRefresh={() => void items.refetch()}
                    isRefreshing={items.isFetching}
                    refreshable={showList}
                  />
                </div>
              </>
            ) : (
              <div className={linkPromptBody()}>
                <ConnectPrompt source={source} expired={reauthNeeded} />
              </div>
            )}
          </div>
        ) : (
          <ConnectPrompt source={source} expired={reauthNeeded} />
        )}
      </DialogContent>
    </Dialog>
  );
}
