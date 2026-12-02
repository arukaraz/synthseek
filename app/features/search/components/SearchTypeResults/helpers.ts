import { ContentType, type CatalogLibraryState, type MusicTrack, type SearchPage } from "@api/__generated__/types";
import type { CatalogTileItem } from "@components/CatalogBrowse";

export function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export function tracksOfPages(pages: SearchPage[]): MusicTrack[] {
  return uniqueById(pages.flatMap((page) => (page.type === ContentType.enum.track ? page.items : [])));
}

export function tilesOfPages(pages: SearchPage[]): CatalogTileItem[] {
  return uniqueById(
    pages.flatMap((page): CatalogTileItem[] => (page.type === ContentType.enum.track ? [] : page.items))
  );
}

export function stateOfPages(pages: SearchPage[]): CatalogLibraryState {
  return {
    tracks: Object.fromEntries(pages.flatMap((page) => Object.entries(page.state.tracks))),
    albums: Object.fromEntries(pages.flatMap((page) => Object.entries(page.state.albums))),
  };
}

export function hiddenOfPages(pages: SearchPage[]): number {
  return new Set(pages.flatMap((page) => page.hiddenIds)).size;
}

export function canHideOwned(type: ContentType): boolean {
  return type === ContentType.enum.track || type === ContentType.enum.album;
}
