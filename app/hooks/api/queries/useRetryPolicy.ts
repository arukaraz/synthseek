import { trpc } from "@utils/trpc";

export function useRetryPolicy() {
  return trpc.requests.getRetryPolicy.useQuery(undefined, {
    staleTime: 60 * 1000,
  });
}
