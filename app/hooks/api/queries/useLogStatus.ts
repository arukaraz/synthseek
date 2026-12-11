import { trpc } from "@utils/trpc";

const LOG_STATUS_POLL_MS = 3000;

export function useLogStatus() {
  return trpc.logs.status.useQuery(undefined, {
    staleTime: 30 * 1000,
    refetchInterval: (query) => (query.state.data?.trimming ? LOG_STATUS_POLL_MS : false),
  });
}
