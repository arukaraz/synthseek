import { DropImportFileStatus, type DropImportUpdatePayload } from "@api/__generated__/types";
import { isDropImportBatchSettled } from "@utils/status-helpers";
import type { QueryClient } from "@tanstack/react-query";
import type { trpc } from "@utils/trpc";

import { invalidateLibraryViews, invalidateLibraryViewsNow } from "../../shared/libraryInvalidation";
import { invalidateRequestList, invalidateRequestListNow } from "../../shared/requestListInvalidation";
import { throttledInvalidation } from "../../shared/throttledInvalidation";

type Utils = ReturnType<typeof trpc.useUtils>;

const SETTLED_FILE_STATUSES = new Set<DropImportFileStatus>([
  DropImportFileStatus.enum.imported,
  DropImportFileStatus.enum.already_in_library,
]);

function withRow<T extends { id: string }>(rows: T[], row: T): T[] {
  if (!rows.some((existing) => existing.id === row.id)) return [...rows, row];
  return rows.map((existing) => (existing.id === row.id ? row : existing));
}

function writeBatch(event: DropImportUpdatePayload, utils: Utils): void {
  const { batch, file } = event;
  utils.import.getBatch.setData({ batchId: batch.id }, (old) => {
    if (old === undefined) return old;
    return { ...batch, files: file === undefined ? old.files : withRow(old.files, file) };
  });
}

const batchRows = throttledInvalidation((utils) => {
  void utils.import.getBatch.invalidate();
});

export function handleDropImportUpdate(event: DropImportUpdatePayload, utils: Utils, queryClient: QueryClient): void {
  writeBatch(event, utils);
  if (event.file === undefined) batchRows.run(utils);

  const batchSettled = isDropImportBatchSettled(event.batch.status);
  const fileSettled = event.file !== undefined && SETTLED_FILE_STATUSES.has(event.file.status);

  if (batchSettled) {
    invalidateRequestListNow({ utils, queryClient });
    invalidateLibraryViewsNow(utils);
    return;
  }

  if (fileSettled) {
    invalidateRequestList({ utils, queryClient });
    invalidateLibraryViews(utils);
  }
}
