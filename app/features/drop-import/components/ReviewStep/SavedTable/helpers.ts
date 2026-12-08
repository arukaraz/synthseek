import type { DropImportFile, DropImportMatch } from "../../../types";
import type { SavedRow } from "../types";

export function savedRows(
  file: DropImportFile,
  match: DropImportMatch,
  coverLabels: { inFile: string; fromCatalog: string }
): SavedRow[] {
  const tags = file.facts?.tags ?? null;
  const text = (value: string | number | null | undefined): string =>
    value === null || value === undefined ? "" : String(value);
  const row = (key: SavedRow["key"], inFile: string, catalog: string): SavedRow => ({
    key,
    inFile,
    saved: catalog === "" ? inFile : catalog,
  });
  const cover = tags?.hasCover === true ? coverLabels.inFile : "";
  return [
    row("title", text(tags?.title), match.title),
    row("artist", text(tags?.artist), match.artist),
    row("album", text(tags?.album), match.album),
    row("track", text(tags?.trackNumber), text(match.trackNumber)),
    row("year", text(tags?.year), text(match.year)),
    row("genre", text(tags?.genre), text(match.genre)),
    row("cover", cover, cover !== "" || match.coverUrl === null ? "" : coverLabels.fromCatalog),
  ];
}

export function changedRows(rows: readonly SavedRow[]): number {
  return rows.filter((row) => row.inFile !== row.saved).length;
}
