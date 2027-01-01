import type { HeldCopy } from "@api/__generated__/types";
import { trpc } from "@utils/trpc";

export function useHeldCopy(trackId: string): HeldCopy | null {
  const { data } = trpc.requests.heldCopies.useQuery(undefined, {
    select: (copies) => copies.find((copy) => copy.trackRequestId === trackId) ?? null,
  });
  return data ?? null;
}
