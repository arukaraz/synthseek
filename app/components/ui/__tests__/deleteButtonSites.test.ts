import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { describe, expect, it } from "vitest";

const APP_ROOT = resolve(__dirname, "../../..");

const TRASH_ICON_OWNERS = new Set([
  "components/ui/DeleteButton/DeleteButton.tsx",
  "components/Player/EqualizerSection.tsx",
  "features/content-detail/components/PlaylistWorkshop/WorkshopCover.tsx",
  "features/content-detail/components/PlaylistWorkshop/WorkshopDetails.tsx",
  "features/content-detail/components/PlaylistWorkshop/WorkshopTracks.tsx",
  "features/library/components/LibraryCard/PlaylistCardMenu.tsx",
  "features/library/components/LibraryFileFlow/helpers.ts",
  "features/library/components/StationsViewMode/StationActionsCell.tsx",
  "features/requests/components/RequestDetail/RequestDetailHeroMenu.tsx",
  "features/requests/components/Toolbar/RequestsToolbarMenu.tsx",
]);

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory())
      return entry.name === "__tests__" || entry.name === "node_modules" ? [] : sourceFiles(path);
    return entry.name.endsWith(".tsx") || entry.name.endsWith(".ts") ? [path] : [];
  });
}

describe("delete buttons", () => {
  it("draw the trash icon only through DeleteButton, outside the menus, the selection-bar actions and the three button families that keep their own", () => {
    const owners = sourceFiles(APP_ROOT)
      .filter((path) => readFileSync(path, "utf8").includes("Trash2"))
      .map((path) => relative(APP_ROOT, path));

    expect(owners.filter((path) => !TRASH_ICON_OWNERS.has(path))).toEqual([]);
  });

  it("lists no file that stopped drawing the trash icon", () => {
    const stale = [...TRASH_ICON_OWNERS].filter(
      (path) => !readFileSync(join(APP_ROOT, path), "utf8").includes("Trash2")
    );

    expect(stale).toEqual([]);
  });
});
