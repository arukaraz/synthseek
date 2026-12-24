import { trpc } from "@utils/trpc";

export function useRefreshRatings() {
  const utils = trpc.useUtils();

  return () =>
    Promise.all([
      utils.playback.trackRatings.invalidate(),
      utils.library.getTracks.invalidate(),
      utils.contentDetail.artistTopTracks.invalidate(),
      utils.contentDetail.albumDetail.invalidate(),
      utils.contentDetail.playlistDetail.invalidate(),
      utils.widgets.setList.invalidate(),
      utils.widgets.data.invalidate(),
    ]);
}
