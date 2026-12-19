"use client";

import { useLibraryScanStatus } from "@hooks/api/queries/useLibraryScanStatus";

import { ArtistPairsList } from "./ArtistPairsList";
import { DuplicateResolutionRow } from "./DuplicateResolutionRow";
import { DuplicatesContent } from "./DuplicatesContent";
import { MaintenancePage } from "./MaintenancePage";

export function DuplicatesSection() {
  const status = useLibraryScanStatus();

  return (
    <MaintenancePage surface="duplicates">
      <DuplicateResolutionRow />
      <ArtistPairsList />
      <DuplicatesContent enabled reclaiming={status.data?.reclaimRunning ?? false} />
    </MaintenancePage>
  );
}
