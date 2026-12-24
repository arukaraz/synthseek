import type { ContentType } from "@api/__generated__/types";
import { useDebounce } from "@hooks/ui/useDebounce";

import { QUICK_SEARCH_DEBOUNCE_MS } from "./constants";
import { useSearchContent } from "./useSearchContent";

export function useQuickSearch(draft: string, types: ContentType[], enabled: boolean, limit: number) {
  const query = useDebounce(draft.trim(), { delay: QUICK_SEARCH_DEBOUNCE_MS });
  const result = useSearchContent(query, types, { enabled, limit });

  return { query, data: result.data, isFetching: result.isFetching };
}
