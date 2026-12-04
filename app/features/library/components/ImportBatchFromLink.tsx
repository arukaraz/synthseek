"use client";

import { DropImportModal } from "@features/drop-import";
import { useUrlParam } from "@hooks/ui/useUrlParam";

import { IMPORT_BATCH_PARAM } from "../constants";

export function ImportBatchFromLink() {
  const [batchId, setBatchId] = useUrlParam(IMPORT_BATCH_PARAM);

  return (
    <DropImportModal
      open={batchId !== undefined}
      onOpenChange={(open) => {
        if (!open) setBatchId(null);
      }}
      initialBatchId={batchId ?? null}
    />
  );
}
