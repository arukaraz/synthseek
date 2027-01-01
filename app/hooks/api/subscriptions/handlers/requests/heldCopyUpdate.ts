import type { HeldCopy, HeldCopyUpdatePayload } from "@api/__generated__/types";
import type { QueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { trpc } from "@utils/trpc";

export function handleHeldCopyUpdate(event: HeldCopyUpdatePayload, queryClient: QueryClient): void {
  queryClient.setQueriesData<HeldCopy[]>({ queryKey: getQueryKey(trpc.requests.heldCopies) }, (old) => {
    if (!old) return old;
    const others = old.filter((copy) => copy.trackRequestId !== event.trackRequestId);
    return event.copy === null ? others : [...others, event.copy];
  });
}
