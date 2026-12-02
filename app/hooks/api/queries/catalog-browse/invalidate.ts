import type { trpc } from "@utils/trpc";

export function invalidateCatalogBrowse(utils: ReturnType<typeof trpc.useUtils>): void {
  void utils.music.searchOverview.invalidate();
  void utils.music.searchPage.invalidate();
  void utils.music.getGenrePage.invalidate();
}
