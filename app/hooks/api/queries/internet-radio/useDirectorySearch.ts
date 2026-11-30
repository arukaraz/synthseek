import { trpc } from "@utils/trpc";

import { DIRECTORY_SEARCH_STALE_MS } from "./constants";
import type { DirectorySearchInput } from "./types";

export function useDirectorySearch(input: DirectorySearchInput, enabled: boolean) {
  return trpc.internetRadio.searchDirectory.useQuery(input, {
    enabled,
    staleTime: DIRECTORY_SEARCH_STALE_MS,
    retry: false,
  });
}
