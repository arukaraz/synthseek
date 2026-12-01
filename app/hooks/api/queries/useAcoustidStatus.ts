import { trpc } from "@utils/trpc";

export function useAcoustidStatus() {
  return trpc.settings.acoustidStatus.useQuery(undefined, { staleTime: 30 * 1000 });
}
