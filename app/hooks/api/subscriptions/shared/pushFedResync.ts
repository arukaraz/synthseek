import type { QueryClient } from "@tanstack/react-query";
import type { trpc } from "@utils/trpc";

import { invalidateLibrarySummaryNow, invalidateLibraryViewsNow } from "./libraryInvalidation";
import { invalidateRequestListNow } from "./requestListInvalidation";

type Utils = ReturnType<typeof trpc.useUtils>;

export function resyncPushFedQueries(utils: Utils, queryClient: QueryClient): void {
  invalidateRequestListNow({ utils, queryClient });
  invalidateLibrarySummaryNow(utils);
  void utils.requests.activeReleases.invalidate();
  void utils.requests.keptReleases.invalidate();
  void utils.requests.getPlaylistSyncAllItems.invalidate();
  void utils.requests.getPlaylistSyncAllState.invalidate();
  void utils.requests.playlistSyncTargets.invalidate();
  void utils.requests.getTrackAttempts.invalidate();
  void utils.requests.getTrackFile.invalidate();
  void utils.requests.heldCopies.invalidate();
  void utils.settings.get.invalidate();
  void utils.import.getBatch.invalidate();
  void utils.maintenance.counts.invalidate();
  void utils.maintenance.systemStatus.invalidate();
  void utils.requests.review.list.invalidate();
  void utils.library.scan.duplicateGroups.invalidate();
  void utils.library.scan.status.invalidate();
  void utils.library.scan.unidentified.list.invalidate();
  void utils.settings.recycleBin.list.invalidate();
  void utils.settings.stagedReleases.list.invalidate();
  void utils.settings.recycleBin.status.invalidate();
  void utils.settings.quarantine.list.invalidate();
  void utils.playback.favoriteTrackIds.invalidate();
  void utils.playback.scrobble.connections.invalidate();
  void utils.playback.listeningNow.invalidate();
  void utils.theme.state.invalidate();
  void utils.theme.files.invalidate();
  void utils.theme.history.invalidate();
  void utils.theme.fonts.invalidate();
  void utils.contentDetail.albumPurchaseLinks.invalidate(undefined, {
    predicate: (query) => query.state.data?.pending === true,
  });
  void utils.contentDetail.artistSupportLinks.invalidate(undefined, {
    predicate: (query) => query.state.data?.pending === true,
  });
  void utils.contentDetail.artistDiscography.invalidate(undefined, {
    predicate: (query) => query.state.data?.releaseTypesPending === true,
  });
  invalidateLibraryViewsNow(utils);
}
