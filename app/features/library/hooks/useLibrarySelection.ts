"use client";

import { RequestStatus } from "@api/__generated__/types";
import type { LibraryTrackItem } from "@hooks/api/queries/library/types";
import { useSelection } from "@hooks/ui/useSelection";
import { useMemo } from "react";

import { canSearchBetterQuality } from "../components/LibraryTable/cells/helpers";

export function useLibrarySelection() {
  const selection = useSelection<LibraryTrackItem>();
  const { selectors } = selection;

  const librarySelectors = useMemo(
    () => ({
      ...selectors,
      selectedFailedIds: (items: LibraryTrackItem[]) =>
        selectors.filterSelected(items, (item) => item.status === RequestStatus.enum.failed),
      selectedUpgradableIds: (items: LibraryTrackItem[]) => selectors.filterSelected(items, canSearchBetterQuality),
      selectedPlayableIds: (items: LibraryTrackItem[]) => selectors.filterSelected(items, (item) => item.playable),
      selectedInLibraryIds: (items: LibraryTrackItem[]) =>
        selectors.filterSelected(items, (item) => item.libraryPath !== null),
    }),
    [selectors]
  );

  return {
    ...selection,
    selectors: librarySelectors,
  };
}

export type LibrarySelection = ReturnType<typeof useLibrarySelection>;
