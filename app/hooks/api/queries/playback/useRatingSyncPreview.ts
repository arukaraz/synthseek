import type { AppRouter } from "@api/__generated__/types";
import type { inferRouterInputs } from "@trpc/server";
import { trpc } from "@utils/trpc";

type PreviewInput = inferRouterInputs<AppRouter>["playback"]["sources"]["ratingSyncPreview"];

export function useRatingSyncPreview(server: PreviewInput["server"], enabled: boolean) {
  return trpc.playback.sources.ratingSyncPreview.useQuery({ server }, { enabled, gcTime: 0, staleTime: 0 });
}
