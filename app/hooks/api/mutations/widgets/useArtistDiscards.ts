import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

function useDiscardRefresh() {
  const utils = trpc.useUtils();
  return () => void utils.widgets.data.invalidate();
}

export function useDiscardArtists() {
  const refresh = useDiscardRefresh();
  return trpc.widgets.discardArtists.useMutation({
    onSuccess: refresh,
    onError: (error) => errorToast(error, "widgets.discardFailed"),
  });
}

export function useResetDiscardedArtists() {
  const refresh = useDiscardRefresh();
  return trpc.widgets.resetDiscardedArtists.useMutation({
    onSuccess: refresh,
    onError: (error) => errorToast(error, "widgets.resetDiscardsFailed"),
  });
}
