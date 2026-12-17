"use client";

import {
  ContentType,
  RequestStatus,
  type MediaServerKey,
  type RequestListItem,
  type RetryScope,
  type TrackRequest,
} from "@api/__generated__/types";
import {
  useApproveTracks,
  useCancelAlbum,
  useCancelPlaylist,
  useDeleteAlbum,
  useDeletePlaylist,
  usePauseAlbum,
  usePausePlaylist,
  usePrioritizeAlbum,
  usePrioritizePlaylist,
  useRejectTracks,
  useResumeAlbum,
  useResumePlaylist,
  useRetryAlbum,
  useRetryPlaylist,
  useSyncPlaylistTo,
} from "@hooks/api";
import { useSyncPlaylistFromSource } from "@hooks/api/mutations/library-source/useSyncPlaylistFromSource";
import { useExportCollection } from "@hooks/api/queries/portability/useExportCollection";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { isOwnerOrAdminFE } from "@utils/authorization";
import { confirm } from "@utils/confirm";
import { downloadText } from "@utils/download";
import { librarySourceName } from "@utils/library-sources";
import { isCancellableStatus, isProcessingStatus } from "@utils/status-helpers";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { idsOfStatus } from "../components/RequestDetail/helpers";
import { exportFilename } from "../helpers";

interface UseRequestActions {
  retry: () => void;
  requeueCancelled: () => void;
  remove: () => Promise<void>;
  cancel: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  prioritize: () => void;
  approve: () => void;
  reject: (reason?: string) => void;
  syncTo: (server: MediaServerKey) => void;
  syncSourceNow: () => void;
  exportJspf: () => Promise<void>;
  canManage: boolean;
  canApprove: boolean;
  pendingApprovalCount: number;
  isApproving: boolean;
  rejectError: unknown;
  isRejecting: boolean;
  canRetry: boolean;
  failedTrackCount: number;
  canRequeueCancelled: boolean;
  cancelledTrackCount: number;
  canRequestMissing: boolean;
  missingTrackCount: number;
  canRemove: boolean;
  canCancel: boolean;
  canPause: boolean;
  canResume: boolean;
  isPaused: boolean;
  canPrioritize: boolean;
  canSyncTo: boolean;
  syncExcludeServer: string | null;
  syncSourceName: string | null;
  canExport: boolean;
  isRetrying: boolean;
  syncToPending: boolean;
  syncSourcePending: boolean;
  label: "Album" | "Playlist";
}

export function useRequestActions(request: RequestListItem, tracks: TrackRequest[]): UseRequestActions {
  const { t } = useTranslation("requests");
  const { currentUser, isAdmin } = useAuthContext();
  const canManage = isOwnerOrAdminFE({ id: request.requestedBy.id }, currentUser);
  const isPlaylist = request.contentType === ContentType.enum.playlist;
  const label: "Album" | "Playlist" = isPlaylist ? "Playlist" : "Album";
  const typeLabel = isPlaylist ? t("labels.playlist") : t("labels.album");

  const retryAlbum = useRetryAlbum();
  const retryPlaylist = useRetryPlaylist();
  const syncPlaylistTo = useSyncPlaylistTo();
  const deleteAlbum = useDeleteAlbum();
  const deletePlaylist = useDeletePlaylist();
  const cancelAlbum = useCancelAlbum();
  const cancelPlaylist = useCancelPlaylist();
  const pauseAlbum = usePauseAlbum();
  const pausePlaylist = usePausePlaylist();
  const resumeAlbum = useResumeAlbum();
  const resumePlaylist = useResumePlaylist();
  const prioritizeAlbum = usePrioritizeAlbum();
  const prioritizePlaylist = usePrioritizePlaylist();
  const approveTracks = useApproveTracks();
  const rejectTracks = useRejectTracks();
  const syncFromSource = useSyncPlaylistFromSource();
  const { exportCollection } = useExportCollection();

  const pendingApprovalTrackIds = tracks
    .filter((track) => track.status === RequestStatus.enum.pending_approval)
    .map((track) => track.id);
  const canApprove = isAdmin && pendingApprovalTrackIds.length > 0;

  const failedTrackIds = idsOfStatus(tracks, RequestStatus.enum.failed);
  const cancelledTrackIds = idsOfStatus(tracks, RequestStatus.enum.cancelled);
  const canRetry = canManage && failedTrackIds.length > 0;
  const canRequeueCancelled = canManage && cancelledTrackIds.length > 0;
  const songsOffTheTracklist = tracks.filter((track) => track.outside_tracklist).length;
  const missingTrackCount = Math.max(0, request.total_tracks - (request.requested_tracks - songsOffTheTracklist));
  const canRequestMissing = canManage && !isPlaylist && missingTrackCount > 0;
  const canCancel = canManage && isCancellableStatus(request.status);
  const isPaused = request.status === RequestStatus.enum.paused;
  const canPause = canManage && isProcessingStatus(request.status) && !isPaused;
  const canResume = canManage && isPaused;
  const canPrioritize =
    canManage && tracks.some((track) => track.status === RequestStatus.enum.queued && track.priority === 0);
  const canSyncTo =
    canManage &&
    isPlaylist &&
    (request.status === RequestStatus.enum.complete || request.status === RequestStatus.enum.partially_complete);
  const syncSourceName = canManage && isPlaylist ? librarySourceName(request.source_provider) : null;

  const isRetrying = isPlaylist ? retryPlaylist.isPending : retryAlbum.isPending;

  const retryOnly = (only: RetryScope) => {
    if (isPlaylist) retryPlaylist.mutate({ playlistId: request.id, only });
    else retryAlbum.mutate({ albumId: request.id, only });
  };

  const retry = () => {
    if (failedTrackIds.length > 0) retryOnly(RequestStatus.enum.failed);
  };

  const requeueCancelled = () => {
    if (cancelledTrackIds.length > 0) retryOnly(RequestStatus.enum.cancelled);
  };

  const prioritize = () => {
    if (isPlaylist) prioritizePlaylist.mutate({ playlistId: request.id });
    else prioritizeAlbum.mutate({ albumId: request.id });
  };

  const approve = () => {
    if (pendingApprovalTrackIds.length === 0) return;
    approveTracks.mutate({ trackIds: pendingApprovalTrackIds });
  };

  const reject = (reason?: string) => {
    if (pendingApprovalTrackIds.length === 0) return;
    rejectTracks.mutate({ trackIds: pendingApprovalTrackIds, reason });
  };

  const remove = async () => {
    const confirmed = await confirm({
      title: t("confirm.removeTitle", { label: typeLabel }),
      message: t("confirm.removeMessage", { name: request.name, artist: request.credited_artist }),
      variant: "danger",
      confirmText: t("confirm.removeConfirm", { label: typeLabel }),
      cancelText: t("confirm.removeKeep"),
    });
    if (!confirmed) return;
    if (isPlaylist) deletePlaylist.mutate({ playlistId: request.id });
    else deleteAlbum.mutate({ albumId: request.id });
  };

  const cancel = async () => {
    const confirmed = await confirm({
      title: t("confirm.cancelDownloadsTitle", { label: typeLabel }),
      message: t("confirm.cancelDownloadsMessage", { name: request.name, artist: request.credited_artist }),
      variant: "danger",
      confirmText: t("confirm.cancelDownloadsConfirm"),
      cancelText: t("confirm.cancelDownloadsKeep"),
    });
    if (!confirmed) return;
    if (isPlaylist) cancelPlaylist.mutate({ playlistId: request.id });
    else cancelAlbum.mutate({ albumId: request.id });
  };

  const pause = () => {
    if (isPlaylist) pausePlaylist.mutate({ playlistId: request.id });
    else pauseAlbum.mutate({ albumId: request.id });
  };

  const resume = () => {
    if (isPlaylist) resumePlaylist.mutate({ playlistId: request.id });
    else resumeAlbum.mutate({ albumId: request.id });
  };

  const syncTo = (server: MediaServerKey) => {
    syncPlaylistTo.mutate({ playlistId: request.id, server });
  };

  const syncSourceNow = () => {
    syncFromSource.mutate({ playlistId: request.id });
  };

  const exportJspf = async () => {
    try {
      const doc = await exportCollection({ id: request.id, type: isPlaylist ? "playlist" : "album" });
      downloadText(exportFilename(request.name), JSON.stringify(doc, null, 2));
    } catch {
      toast.error(t("export.failed"));
    }
  };

  return {
    retry,
    requeueCancelled,
    remove,
    cancel,
    pause,
    resume,
    prioritize,
    approve,
    reject,
    syncTo,
    syncSourceNow,
    exportJspf,
    canManage,
    canApprove,
    pendingApprovalCount: pendingApprovalTrackIds.length,
    isApproving: approveTracks.isPending || rejectTracks.isPending,
    rejectError: rejectTracks.error,
    isRejecting: rejectTracks.isPending,
    canRetry,
    failedTrackCount: failedTrackIds.length,
    canRequeueCancelled,
    cancelledTrackCount: cancelledTrackIds.length,
    canRequestMissing,
    missingTrackCount,
    canRemove: canManage,
    canCancel,
    canPause,
    canResume,
    isPaused,
    canPrioritize,
    canSyncTo,
    syncExcludeServer: request.source_provider,
    syncSourceName,
    canExport: canManage,
    isRetrying,
    syncToPending: syncPlaylistTo.isPending,
    syncSourcePending: syncFromSource.isPending,
    label,
  };
}
