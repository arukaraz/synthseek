import { trpc } from "@utils/trpc";

const COVERS_POLL_MS = 3000;

export function useDiskUsage() {
  return trpc.settings.disk.usage.useQuery(undefined, {
    staleTime: 30 * 1000,
  });
}

export function useCatalogData() {
  return trpc.settings.disk.catalogData.useQuery(undefined, {
    staleTime: 30 * 1000,
  });
}

export function useLeftovers(enabled: boolean) {
  return trpc.settings.disk.leftovers.useQuery(undefined, {
    enabled,
    staleTime: 30 * 1000,
  });
}

export function useEmptyFolders() {
  return trpc.settings.disk.emptyFolders.useQuery(undefined, {
    staleTime: 30 * 1000,
  });
}

export function useDatabaseUsage() {
  return trpc.settings.disk.database.useQuery(undefined, {
    staleTime: 30 * 1000,
  });
}

export function useCoversStatus() {
  return trpc.settings.disk.covers.useQuery(undefined, {
    staleTime: 30 * 1000,
    refetchInterval: (query) => {
      const data = query.state.data;
      return data && (!data.ready || data.trimming) ? COVERS_POLL_MS : false;
    },
  });
}
