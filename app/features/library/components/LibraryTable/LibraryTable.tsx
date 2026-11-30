"use client";

import { BulkActionBar, selectionAction, selectionActionLabel, type BulkAction } from "@components/ui/BulkActionBar";
import { Checkbox } from "@components/ui/Checkbox";
import { DataTable, type ColumnDef } from "@components/ui/Table";
import { useElementHeight } from "@hooks/ui/useElementHeight";
import { useRangePreview } from "@hooks/ui/useRangePreview";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { CirclePlus, ListPlus, RefreshCcw, Sparkles } from "lucide-react";
import { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";

import { AddToPlaylistDropdown } from "../AddToPlaylistDropdown";
import { applySelectionShortcut, rangePreviewTone, selectedTracksFileTarget } from "../../helpers";
import { fileBulkActions } from "../LibraryFileFlow";
import { useLibraryTrackActions } from "../../hooks/useLibraryTrackActions";
import { selectCell, tableWrap } from "./styles";
import type { LibraryTableProps } from "./types";

export function LibraryTable<TItem>({
  items,
  total,
  columns,
  getRowId,
  emptyMessage,
  selection,
  rows,
  onRowClick,
  rowAttrs,
}: LibraryTableProps<TItem>) {
  const { t } = useTranslation("library");
  const { isAdmin } = useAuthContext();
  const actions = useLibraryTrackActions();
  const { previewId, trackRow } = useRangePreview();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [barRef, barHeight] = useElementHeight<HTMLDivElement>();

  const selectionItems = selection?.items;
  const trackItems = selectionItems ?? [];
  const sel = selection?.collapsed ? undefined : selection?.selection;
  const allSelected = sel?.selectors.allSelectedOnPage(trackItems) ?? false;
  const someSelected = sel?.selectors.someSelectedOnPage(trackItems) ?? false;
  const failedIds = sel?.selectors.selectedFailedIds(trackItems) ?? [];
  const upgradableIds = sel?.selectors.selectedUpgradableIds(trackItems) ?? [];
  const playableIds = sel?.selectors.selectedPlayableIds(trackItems) ?? [];
  const inLibraryIds = sel?.selectors.selectedInLibraryIds(trackItems) ?? [];

  const orderedIds = useMemo(() => (selectionItems ?? []).map((item) => item.id), [selectionItems]);
  const preview = sel && previewId ? sel.rangeTo(orderedIds, previewId) : null;
  const previewIds = new Set(preview?.ids ?? []);
  const previewTone = rangePreviewTone(preview);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!sel) return;
    if (applySelectionShortcut(event, sel, orderedIds)) return;
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    const boxes = wrapRef.current?.querySelectorAll('tbody [role="checkbox"]');
    if (!boxes) return;

    const index = Array.from(boxes).findIndex((node) => node === document.activeElement);
    if (index === -1) return;

    const nextIndex = event.key === "ArrowDown" ? index + 1 : index - 1;
    const nextBox = boxes[nextIndex];
    const nextId = orderedIds[nextIndex];
    if (!(nextBox instanceof HTMLElement) || nextId === undefined) return;

    event.preventDefault();
    nextBox.focus();
    if (event.shiftKey) sel.extendTo(orderedIds, nextId);
  };

  const selectColumn: ColumnDef<TItem> | null = sel
    ? {
        key: "select",
        className: "w-[6%]",
        header: () => (
          <Checkbox
            checked={allSelected ? true : someSelected ? "indeterminate" : false}
            onCheckedChange={(value) =>
              sel.setMany(
                trackItems.map((item) => item.id),
                value === true
              )
            }
            aria-label={t("page.selection.selectAll")}
          />
        ),
        cell: (item) => {
          const id = getRowId(item);
          return (
            <div
              className={selectCell()}
              onMouseEnter={() => trackRow(id)}
              onMouseLeave={() => trackRow(null)}
              onMouseDownCapture={(event) => {
                if (event.shiftKey) event.preventDefault();
              }}
              onClickCapture={(event) => {
                event.preventDefault();
                if (event.shiftKey) sel.extendTo(orderedIds, id);
                else sel.toggle(id);
                const box = event.currentTarget.querySelector('[role="checkbox"]');
                if (box instanceof HTMLElement) box.focus();
              }}
            >
              <Checkbox
                checked={sel.isSelected(id)}
                preview={previewIds.has(id) ? previewTone : "none"}
                aria-label={t("page.selection.selectRow")}
              />
            </div>
          );
        },
      }
    : null;

  const tableColumns = selectColumn ? [selectColumn, ...columns] : columns;

  const bulkActions: BulkAction[] = [];
  if (failedIds.length > 0) {
    bulkActions.push({
      icon: RefreshCcw,
      label: t("page.selection.retryFailed", { count: failedIds.length }),
      onClick: () => actions.retryFailed(failedIds),
      count: failedIds.length,
      disabled: actions.isRetrying,
    });
  }
  if (upgradableIds.length > 0) {
    bulkActions.push({
      icon: Sparkles,
      label: t("page.selection.searchBetterQuality", { count: upgradableIds.length }),
      onClick: () => actions.searchBetterQuality(upgradableIds),
      count: upgradableIds.length,
      disabled: actions.isUpgrading,
    });
  }
  if (sel && playableIds.length > 0) {
    bulkActions.push({
      icon: CirclePlus,
      label: t("page.selection.addToQueue", { count: playableIds.length }),
      onClick: () => {
        void selection?.onEnqueue(playableIds).then((added) => {
          if (added) sel.clear();
        });
      },
      count: playableIds.length,
    });
  }
  if (selection && isAdmin) {
    bulkActions.push(
      ...fileBulkActions(selectedTracksFileTarget(trackItems, inLibraryIds), inLibraryIds.length, selection.fileActions)
    );
  }

  const addToPlaylistLabel = t("page.selection.addToPlaylist");

  return (
    <div ref={wrapRef} className={tableWrap()} onKeyDown={handleKeyDown}>
      {sel && sel.selectedCount > 0 ? (
        <BulkActionBar
          ref={barRef}
          count={sel.selectedCount}
          countLabel={t("page.selection.selected")}
          actions={bulkActions}
          clearLabel={t("page.selection.clear")}
          onClear={sel.clear}
          trailing={
            <AddToPlaylistDropdown
              trackIds={[...sel.selectedIds]}
              onDone={sel.clear}
              trigger={
                <button type="button" className={selectionAction()} aria-label={addToPlaylistLabel}>
                  <ListPlus className="size-3.5 shrink-0" aria-hidden />
                  <span className={selectionActionLabel()} aria-hidden>
                    {addToPlaylistLabel}
                  </span>
                </button>
              }
            />
          }
        />
      ) : null}

      {rows ?? (
        <DataTable
          data={items}
          columns={tableColumns}
          getRowId={getRowId}
          emptyMessage={emptyMessage}
          fixedLayout
          totalRows={total}
          stickyOffset={barHeight}
          onRowClick={onRowClick}
          rowAttrs={(item) => ({
            "data-range-preview": previewTone !== "none" && previewIds.has(getRowId(item)) ? previewTone : undefined,
            ...rowAttrs?.(item),
          })}
        />
      )}
    </div>
  );
}
