import { keepPreviousData } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

import { LOCAL_TRACK_CANDIDATES_STALE_MS } from "./constants";

export function useLocalTrackCandidates(trackId: string, query: string) {
  return trpc.library.local.candidates.useQuery(
    { trackId, query },
    { staleTime: LOCAL_TRACK_CANDIDATES_STALE_MS, placeholderData: keepPreviousData }
  );
}

export function useLocalLinkPreview(trackId: string, externalId: string) {
  return trpc.library.local.linkPreview.useQuery({ trackId, externalId }, { staleTime: 0, gcTime: 0 });
}

export function useLocalTrackTags(trackId: string) {
  return trpc.library.local.tags.useQuery(
    { trackId },
    { staleTime: 0, gcTime: 0, refetchOnWindowFocus: false, retry: false }
  );
}
