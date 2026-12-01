import { hashKey } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";

import type { WidgetDataInput } from "@hooks/api/queries/widgets/types";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

function useDiscardRefresh(own: WidgetDataInput | null) {
  const utils = trpc.useUtils();
  return () => {
    if (own === null) return utils.widgets.data.invalidate();
    const ownHash = hashKey(getQueryKey(trpc.widgets.data, own, "query"));
    void utils.widgets.data.invalidate(undefined, { predicate: (query) => query.queryHash !== ownHash });
    return utils.widgets.data.invalidate(own);
  };
}

export function useDiscardArtists(own: WidgetDataInput | null) {
  const refresh = useDiscardRefresh(own);
  return trpc.widgets.discardArtists.useMutation({
    onSuccess: refresh,
    onError: (error) => errorToast(error, "widgets.discardFailed"),
  });
}

export function useResetDiscardedArtists(own: WidgetDataInput | null) {
  const refresh = useDiscardRefresh(own);
  return trpc.widgets.resetDiscardedArtists.useMutation({
    onSuccess: refresh,
    onError: (error) => errorToast(error, "widgets.resetDiscardsFailed"),
  });
}
