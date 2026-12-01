import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

import type { FeedbackOptions } from "./types";

export function useUpdateConnectionsSlskd({ silent = false }: FeedbackOptions = {}) {
  const utils = trpc.useUtils();
  return trpc.settings.updateConnectionsSlskd.useMutation({
    onSuccess: () => {
      utils.settings.get.invalidate();
      utils.settings.slskdStatus.invalidate();
      utils.settings.downloadSourcesAvailability.invalidate();
      if (!silent) toast.success(i18n.t("mutations:settings.slskdSaved"));
    },
    onError: (error) => {
      if (!silent) errorToast(error, "settings.slskdFailed");
    },
  });
}

export function useUpdateConnectionsLidarr() {
  const utils = trpc.useUtils();
  return trpc.settings.updateConnectionsLidarr.useMutation({
    onSuccess: () => {
      utils.settings.get.invalidate();
      utils.settings.lidarrStatus.invalidate();
      toast.success(i18n.t("mutations:settings.lidarrSaved"));
    },
    onError: (error) => errorToast(error, "settings.lidarrFailed"),
  });
}

export function useTestLidarr() {
  return trpc.settings.testLidarr.useMutation();
}

export function useUpdateConnectionsNavidrome({ silent = false }: FeedbackOptions = {}) {
  const utils = trpc.useUtils();
  return trpc.settings.updateConnectionsNavidrome.useMutation({
    onSuccess: () => {
      utils.settings.get.invalidate();
      utils.playback.sources.accounts.invalidate();
      if (!silent) toast.success(i18n.t("mutations:settings.navidromeSaved"));
    },
    onError: (error) => {
      if (!silent) errorToast(error, "settings.navidromeFailed");
    },
  });
}

export function useTestNavidrome() {
  return trpc.settings.testNavidrome.useMutation();
}

export function useUpdateConnectionsJellyfin({ silent = false }: FeedbackOptions = {}) {
  const utils = trpc.useUtils();
  return trpc.settings.updateConnectionsJellyfin.useMutation({
    onSuccess: () => {
      utils.settings.get.invalidate();
      utils.playback.sources.accounts.invalidate();
      if (!silent) toast.success(i18n.t("mutations:settings.jellyfinSaved"));
    },
    onError: (error) => {
      if (!silent) errorToast(error, "settings.jellyfinFailed");
    },
  });
}

export function useTestJellyfin() {
  return trpc.settings.testJellyfin.useMutation();
}

export function useUpdateConnectionsPlex() {
  const utils = trpc.useUtils();
  return trpc.settings.updateConnectionsPlex.useMutation({
    onSuccess: () => {
      utils.settings.get.invalidate();
      utils.settings.plexStatus.invalidate();
    },
    onError: (error) => errorToast(error, "settings.plexFailed"),
  });
}

export function useUpdateConnectionsEnrichment({ silent = false }: FeedbackOptions = {}) {
  const utils = trpc.useUtils();
  return trpc.settings.updateConnectionsEnrichment.useMutation({
    onSuccess: () => {
      utils.settings.get.invalidate();
      utils.settings.acoustidStatus.invalidate();
      utils.maintenance.systemStatus.invalidate();
      if (!silent) toast.success(i18n.t("mutations:settings.enrichmentSaved"));
    },
    onError: (error) => {
      if (!silent) errorToast(error, "settings.enrichmentFailed");
    },
  });
}

export function useTestSlskd() {
  return trpc.settings.testSlskd.useMutation();
}

export function useUpdateConnectionsSpotify() {
  const utils = trpc.useUtils();
  return trpc.settings.updateConnectionsSpotify.useMutation({
    onSuccess: () => {
      utils.settings.get.invalidate();
      toast.success(i18n.t("mutations:settings.spotifySaved"));
    },
    onError: (error) => errorToast(error, "settings.spotifyFailed"),
  });
}
