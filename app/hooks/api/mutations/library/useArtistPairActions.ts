import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

type PairDoneKey = "settings:libraryScan.artistPairs.mergeDone" | "settings:libraryScan.artistPairs.keepApartDone";

function toastFor(kind: "done" | "stale", done: PairDoneKey): void {
  if (kind === "done") toast.success(i18n.t(done));
  else toast.info(i18n.t("settings:libraryScan.artistPairs.stale"));
}

export function useMergeArtistPair() {
  const utils = trpc.useUtils();
  return trpc.library.scan.artistPairs.merge.useMutation({
    onSuccess: (result) => {
      void utils.library.scan.artistPairs.list.invalidate();
      void utils.maintenance.counts.invalidate();
      if (result.kind === "done") void utils.library.invalidate();
      toastFor(result.kind, "settings:libraryScan.artistPairs.mergeDone");
    },
    onError: (error) => errorToast(error, "artistPairs.mergeFailed"),
  });
}

export function useKeepArtistPairApart() {
  const utils = trpc.useUtils();
  return trpc.library.scan.artistPairs.keepApart.useMutation({
    onSuccess: (result) => {
      void utils.library.scan.artistPairs.list.invalidate();
      void utils.maintenance.counts.invalidate();
      toastFor(result.kind, "settings:libraryScan.artistPairs.keepApartDone");
    },
    onError: (error) => errorToast(error, "artistPairs.keepApartFailed"),
  });
}
