import { RequestStatus, SubscriptionEventType, type SubscriptionEvent } from "@api/__generated__/types";
import {
  applyPlaybackState,
  applyPlayerCommand,
  currentDeviceId,
  noDeviceIdYet,
  subscribeDeviceId,
} from "@hooks/ui/player";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { useQueryClient } from "@tanstack/react-query";
import { trpc } from "@utils/trpc";
import { useRef, useSyncExternalStore } from "react";
import {
  handleAlbumUpdate,
  handleAttemptUpdate,
  handleDropImportUpdate,
  handleHeldCopyUpdate,
  handleLibraryImportProgress,
  handlePlaylistPlexCreated,
  handlePlaylistSyncAllProgress,
  handlePlaylistUpdate,
  handlePortabilityProgress,
  handleReleaseProgress,
  handleTrackUpdate,
} from "./handlers/requests";
import {
  handleContentDetailUpdate,
  handleListeningNowUpdate,
  handleMaintenanceUpdate,
  handleSettingsUpdate,
  handleUserActivity,
  handleVersionUpdate,
} from "./handlers/system";
import { isDuplicate } from "./shared/dedup";
import {
  announceAlbumProgress,
  announceDropImport,
  announceLibraryImport,
  announcePlaylistProgress,
} from "./shared/progressAnnouncements";
import { invalidateKeptReleases, invalidateLibrarySummary, invalidateLibraryViews } from "./shared/libraryInvalidation";
import { resyncPushFedQueries } from "./shared/pushFedResync";
import { rehydrateRequestDock } from "./shared/requestDockRehydration";
import { invalidateRequestListNow } from "./shared/requestListInvalidation";

const TERMINAL_STATUSES = new Set<string>([
  RequestStatus.enum.complete,
  RequestStatus.enum.failed,
  RequestStatus.enum.cancelled,
  RequestStatus.enum.delegated,
  RequestStatus.enum.pending_import_review,
]);

const MAX_RECONNECT_ATTEMPTS = 3;

export function useSubscriptions() {
  const utils = trpc.useUtils();
  const queryClient = useQueryClient();
  const { currentUser } = useAuthContext();
  const viewerId = currentUser?.id ?? null;
  const reconnectAttemptsRef = useRef(0);
  const hasStreamConnectedRef = useRef(false);
  const lastEventRef = useRef<Map<string, number>>(new Map());

  const deviceId = useSyncExternalStore(subscribeDeviceId, currentDeviceId, noDeviceIdYet);

  trpc.subscriptionEvents.onEvent.useSubscription(deviceId === null ? undefined : { deviceId }, {
    enabled: deviceId !== null,
    onStarted: () => {
      reconnectAttemptsRef.current = 0;

      void rehydrateRequestDock(utils).catch(() => undefined);
      if (hasStreamConnectedRef.current) {
        resyncPushFedQueries(utils, queryClient);
        void utils.playback.activeState.refetch();
      }
      hasStreamConnectedRef.current = true;
    },

    onData: (event: SubscriptionEvent) => {
      if (isDuplicate(event, lastEventRef.current)) return;

      switch (event.eventType) {
        case SubscriptionEventType.TrackUpdate:
          handleTrackUpdate(event, utils, queryClient);
          if (TERMINAL_STATUSES.has(event.status)) {
            invalidateLibrarySummary(utils);
          }
          if (event.status === RequestStatus.enum.complete) {
            invalidateLibraryViews(utils);
            invalidateKeptReleases(utils);
          }
          break;
        case SubscriptionEventType.ReleaseProgress:
          handleReleaseProgress(event, queryClient);
          break;
        case SubscriptionEventType.HeldCopyUpdate:
          handleHeldCopyUpdate(event, queryClient);
          break;
        case SubscriptionEventType.AttemptUpdate:
          handleAttemptUpdate(event, utils);
          break;
        case SubscriptionEventType.AlbumUpdate:
          handleAlbumUpdate(event, utils, queryClient);
          announceAlbumProgress(event);
          break;
        case SubscriptionEventType.PlaylistUpdate:
          handlePlaylistUpdate(event, utils, queryClient);
          announcePlaylistProgress(event);
          break;
        case SubscriptionEventType.PlaylistPlexCreated:
          handlePlaylistPlexCreated(event, queryClient);
          break;
        case SubscriptionEventType.PlaylistSyncAllProgress:
          handlePlaylistSyncAllProgress(event, utils, queryClient, viewerId);
          break;
        case SubscriptionEventType.VersionUpdate:
          handleVersionUpdate(event);
          break;
        case SubscriptionEventType.SettingsUpdate:
          handleSettingsUpdate(utils);
          break;
        case SubscriptionEventType.MaintenanceUpdate:
          handleMaintenanceUpdate(event, utils);
          break;
        case SubscriptionEventType.PortabilityProgress:
          handlePortabilityProgress(event, viewerId);
          break;
        case SubscriptionEventType.LibraryImportProgress:
          handleLibraryImportProgress(event, utils, queryClient, viewerId);
          announceLibraryImport(event, viewerId);
          break;
        case SubscriptionEventType.DropImportUpdate:
          handleDropImportUpdate(event, utils, queryClient);
          announceDropImport(event, viewerId);
          break;
        case SubscriptionEventType.PlayerCommand:
          applyPlayerCommand(event);
          break;
        case SubscriptionEventType.PlaybackState:
          applyPlaybackState(event);
          break;
        case SubscriptionEventType.UserActivity:
          handleUserActivity(event, utils, queryClient);
          break;
        case SubscriptionEventType.ListeningNowUpdate:
          handleListeningNowUpdate(event, utils, viewerId);
          break;
        case SubscriptionEventType.ContentDetailUpdate:
          handleContentDetailUpdate(event, utils);
          break;
        default: {
          const _unhandledEventType: never = event;
          break;
        }
      }

      reconnectAttemptsRef.current = 0;
    },

    onError: () => {
      reconnectAttemptsRef.current++;

      if (reconnectAttemptsRef.current > MAX_RECONNECT_ATTEMPTS) {
        invalidateRequestListNow({ utils, queryClient });
        reconnectAttemptsRef.current = 0;
      }
    },
  });

  return null;
}
