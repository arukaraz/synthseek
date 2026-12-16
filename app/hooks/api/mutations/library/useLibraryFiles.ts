import type { inferRouterOutputs } from "@trpc/server";
import { toast } from "sonner";

import type { AppRouter } from "@api/__generated__/types";
import { useRefreshLibraryAfterFileJob } from "@hooks/api/queries/useLibraryFiles";
import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

type FileJobs = inferRouterOutputs<AppRouter>["library"]["files"];

function announceSharedOutcome(outcome: "started" | "busy" | "nothing_to_do"): void {
  if (outcome === "busy") toast.warning(i18n.t("library:files.outcome.busy"));
  if (outcome === "nothing_to_do") toast.info(i18n.t("library:files.outcome.nothingToDo"));
}

function announceMove(result: FileJobs["move"]): void {
  switch (result.outcome) {
    case "not_found":
      toast.error(i18n.t("library:files.outcome.notFound"));
      return;
    case "target_unavailable":
      toast.warning(i18n.t("library:files.outcome.targetUnavailable"));
      return;
    default:
      announceSharedOutcome(result.outcome);
  }
}

function announceDelete(result: FileJobs["delete"]): void {
  switch (result.outcome) {
    case "album_removed":
      toast.success(i18n.t("library:files.outcome.albumRemoved"));
      return;
    case "songs_kept":
      toast.success(i18n.t("library:files.outcome.songsKept"));
      return;
    default:
      announceSharedOutcome(result.outcome);
  }
}

export function useMoveLibraryFiles() {
  const utils = trpc.useUtils();
  return trpc.library.files.move.useMutation({
    onSuccess: (result) => {
      if (result.outcome === "started") void utils.library.files.status.invalidate();
      announceMove(result);
    },
    onError: (error) => errorToast(error),
  });
}

export function useDeleteLibraryFiles() {
  const utils = trpc.useUtils();
  const refresh = useRefreshLibraryAfterFileJob();
  return trpc.library.files.delete.useMutation({
    onSuccess: (result) => {
      if (result.outcome === "started") void utils.library.files.status.invalidate();
      if (result.outcome === "album_removed" || result.outcome === "songs_kept") refresh();
      announceDelete(result);
    },
    onError: (error) => errorToast(error),
  });
}
