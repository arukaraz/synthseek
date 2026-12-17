import { describe, expect, it, vi } from "vitest";

import type { LibraryFilesStatus, LibraryPathRecord } from "@hooks/api/queries/library/types";

import type { LibraryFileJob, LibraryFileTarget } from "../../../types";
import {
  deleteCopy,
  deleteCopyFor,
  fileBulkActions,
  fileJobSummary,
  fileMenuActions,
  fileSelectionOf,
  jobPercent,
  moveTitle,
  pathOptionDetail,
  pathOptionState,
} from "../helpers";

function libraryPath(overrides: Partial<LibraryPathRecord>): LibraryPathRecord {
  return {
    id: "music",
    label: "Music",
    folder: "/music",
    fromEnvironment: true,
    enabled: true,
    isDefault: true,
    namingTemplate: "$albumartist/$album/$track $title",
    access: "writable",
    files: 120,
    sizeBytes: 4_000_000_000,
    freeBytes: 2_000_000_000,
    ruleIds: [],
    lastScanAt: null,
    lastScanOutcome: null,
    ...overrides,
  };
}

describe("pathOptionState", () => {
  it("marks a disabled path disabled whatever its access", () => {
    expect(pathOptionState(libraryPath({ enabled: false, access: "writable" }), [])).toBe("disabled");
  });

  it("marks a read-only path read-only", () => {
    expect(pathOptionState(libraryPath({ access: "readonly" }), [])).toBe("readonly");
  });

  it("marks every kind of unreachable path unreachable", () => {
    const unreachable: LibraryPathRecord["access"][] = ["missing", "not_directory", "unreachable"];
    for (const access of unreachable) {
      expect(pathOptionState(libraryPath({ access }), [])).toBe("unreachable");
    }
  });

  it("marks a writable path current only when it is the single source path", () => {
    expect(pathOptionState(libraryPath({}), ["music"])).toBe("current");
    expect(pathOptionState(libraryPath({}), ["music", "archive"])).toBe("available");
    expect(pathOptionState(libraryPath({}), ["archive"])).toBe("available");
  });
});

describe("pathOptionDetail", () => {
  it("explains why a path cannot be picked", () => {
    expect(pathOptionDetail(libraryPath({}), "current")).toBe("Already here");
    expect(pathOptionDetail(libraryPath({}), "unreachable")).toBe("Not reachable");
  });

  it("shows the free space of an available path, or says it is unknown", () => {
    expect(pathOptionDetail(libraryPath({}), "available")).toMatch(/ free$/);
    expect(pathOptionDetail(libraryPath({ freeBytes: null }), "available")).toBe("Free space unknown");
  });
});

const FINISHED: LibraryFilesStatus = {
  running: false,
  kind: "delete",
  targetPathId: null,
  total: 4,
  processed: 4,
  done: 4,
  failed: 0,
  startedAt: "2026-10-14T10:00:00.000Z",
  finishedAt: "2026-10-14T10:00:05.000Z",
  failures: [],
};

const DELETE_JOB: LibraryFileJob = { kind: "delete", baseline: null, since: 0, visible: true };
const MOVE_JOB: LibraryFileJob = { kind: "move", targetLabel: "Archive", baseline: null, since: 0, visible: true };

describe("fileSelectionOf", () => {
  it("sends album ids for an album and track ids for tracks", () => {
    expect(fileSelectionOf({ scope: "album", albumId: "alb-1", name: "Discovery", pathIds: [] })).toEqual({
      trackIds: [],
      albumIds: ["alb-1"],
    });
    expect(fileSelectionOf({ scope: "tracks", trackIds: ["a", "b"], pathIds: [] })).toEqual({
      trackIds: ["a", "b"],
      albumIds: [],
    });
    expect(fileSelectionOf({ scope: "track", trackId: "a", title: "A", pathIds: [] })).toEqual({
      trackIds: ["a"],
      albumIds: [],
    });
  });

  it("sends every selected album by album id", () => {
    expect(fileSelectionOf({ scope: "albums", albumIds: ["alb-1", "alb-2"], pathIds: ["music"] })).toEqual({
      trackIds: [],
      albumIds: ["alb-1", "alb-2"],
    });
  });
});

describe("moveTitle", () => {
  it("counts the albums of a bulk album move", () => {
    expect(moveTitle({ scope: "albums", albumIds: ["a", "b"], pathIds: [] })).toBe("Move 2 albums");
    expect(moveTitle({ scope: "albums", albumIds: ["a"], pathIds: [] })).toBe("Move 1 album");
  });

  it("names a single track or album, and counts a track selection", () => {
    expect(moveTitle({ scope: "track", trackId: "t1", title: "Aerodynamic", pathIds: [] })).toBe("Move “Aerodynamic”");
    expect(moveTitle({ scope: "album", albumId: "a1", name: "Discovery", pathIds: [] })).toBe("Move “Discovery”");
    expect(moveTitle({ scope: "tracks", trackIds: ["a", "b", "c"], pathIds: [] })).toBe("Move 3 songs");
  });
});

describe("fileMenuActions", () => {
  const track: LibraryFileTarget = { scope: "track", trackId: "t1", title: "Song", pathIds: ["music"] };

  it("offers a member nothing", () => {
    expect(
      fileMenuActions(track, { canMove: true, openMove: vi.fn(), openDelete: vi.fn(), openEdition: vi.fn() }, false)
    ).toEqual([]);
  });

  it("offers an admin move then a danger delete, each opening the shared flow with the target", () => {
    const actions = { canMove: true, openMove: vi.fn(), openDelete: vi.fn(), openEdition: vi.fn() };
    const [move, remove] = fileMenuActions(track, actions, true);

    expect(move?.label).toBe("Move to path…");
    expect(remove?.label).toBe("Delete file");
    expect(remove?.tone).toBe("danger");
    expect(move?.separated).toBe(true);

    move?.onSelect();
    remove?.onSelect();

    expect(actions.openMove).toHaveBeenCalledWith(track);
    expect(actions.openDelete).toHaveBeenCalledWith(track);
  });

  it("drops move when moving is unavailable and disables both for an item with nothing in the library", () => {
    const outside: LibraryFileTarget = { ...track, pathIds: [] };
    const actions = fileMenuActions(
      outside,
      { canMove: false, openMove: vi.fn(), openDelete: vi.fn(), openEdition: vi.fn() },
      true
    );

    expect(actions.map((action) => action.key)).toEqual(["delete"]);
    expect(actions[0]?.disabled).toBe(true);
    expect(actions[0]?.separated).toBe(true);
  });
});

describe("fileMenuActions for an album", () => {
  const album: LibraryFileTarget = { scope: "album", albumId: "a1", name: "Talk That Talk", pathIds: ["music"] };

  it("puts Change album edition first in the separated group, ahead of move and delete", () => {
    const actions = { canMove: true, openMove: vi.fn(), openDelete: vi.fn(), openEdition: vi.fn() };
    const [edition, move, remove] = fileMenuActions(album, actions, true);

    expect([edition?.key, move?.key, remove?.key]).toEqual(["edition", "move", "delete"]);
    expect(edition?.label).toBe("Change album edition…");
    expect([edition?.separated, move?.separated, remove?.separated]).toEqual([true, false, false]);

    edition?.onSelect();

    expect(actions.openEdition).toHaveBeenCalledWith(album);
  });

  it("keeps the edition action when moving is unavailable and still separates only once", () => {
    const actions = fileMenuActions(
      album,
      { canMove: false, openMove: vi.fn(), openDelete: vi.fn(), openEdition: vi.fn() },
      true
    );

    expect(actions.map((action) => action.key)).toEqual(["edition", "delete"]);
    expect(actions.map((action) => action.separated)).toEqual([true, false]);
  });

  it("offers a member no edition action", () => {
    const actions = fileMenuActions(
      album,
      { canMove: true, openMove: vi.fn(), openDelete: vi.fn(), openEdition: vi.fn() },
      false
    );

    expect(actions).toEqual([]);
  });

  it("does not offer it for a track", () => {
    const track: LibraryFileTarget = { scope: "track", trackId: "t1", title: "Song", pathIds: ["music"] };
    const actions = fileMenuActions(
      track,
      { canMove: true, openMove: vi.fn(), openDelete: vi.fn(), openEdition: vi.fn() },
      true
    );

    expect(actions.map((action) => action.key)).toEqual(["move", "delete"]);
  });
});

describe("fileBulkActions", () => {
  const target: LibraryFileTarget = { scope: "albums", albumIds: ["a", "b"], pathIds: ["music"] };

  it("offers move then delete with the eligible count, each opening the shared flow with the target", () => {
    const actions = { canMove: true, openMove: vi.fn(), openDelete: vi.fn(), openEdition: vi.fn() };
    const [move, remove] = fileBulkActions(target, 2, actions);

    expect(move?.label).toBe("Move to path…");
    expect(remove?.label).toBe("Delete files");
    expect(move?.count).toBe(2);

    move?.onClick();
    remove?.onClick();

    expect(actions.openMove).toHaveBeenCalledWith(target);
    expect(actions.openDelete).toHaveBeenCalledWith(target);
  });

  it("offers nothing when no selected item is in the library", () => {
    expect(
      fileBulkActions(target, 0, { canMove: true, openMove: vi.fn(), openDelete: vi.fn(), openEdition: vi.fn() })
    ).toEqual([]);
  });

  it("leaves move out when the library has nowhere else to move to", () => {
    const actions = fileBulkActions(target, 2, {
      canMove: false,
      openMove: vi.fn(),
      openDelete: vi.fn(),
      openEdition: vi.fn(),
    });

    expect(actions.map((action) => action.label)).toEqual(["Delete files"]);
  });
});

describe("deleteCopy", () => {
  it("names the album and speaks of files in the plural", () => {
    const copy = deleteCopy({ scope: "album", albumId: "alb-1", name: "Discovery", pathIds: [] });

    expect(copy.title).toBe("Delete the files of “Discovery”?");
    expect(copy.message).toBe(
      "The files move to the recycle bin and the songs leave the library and any playlist they are in."
    );
    expect(copy.confirm).toBe("Delete files");
  });

  it("counts a bulk selection, keeping the singular for one row", () => {
    expect(deleteCopy({ scope: "tracks", trackIds: ["a", "b"], pathIds: [] }).title).toBe("Delete 2 files?");
    expect(deleteCopy({ scope: "tracks", trackIds: ["a"], pathIds: [] }).confirm).toBe("Delete file");
  });

  it("names a single track and speaks of one file", () => {
    const copy = deleteCopy({ scope: "track", trackId: "t1", title: "Aerodynamic", pathIds: [] });

    expect(copy.title).toBe("Delete “Aerodynamic”?");
    expect(copy.message).toBe(
      "The file moves to the recycle bin and the song leaves the library and any playlist it is in."
    );
    expect(copy.confirm).toBe("Delete file");
  });

  it("counts the albums of a bulk album delete and speaks of files in the plural", () => {
    const copy = deleteCopy({ scope: "albums", albumIds: ["a", "b"], pathIds: [] });

    expect(copy.title).toBe("Delete the files of 2 albums?");
    expect(copy.confirm).toBe("Delete files");
  });
});

describe("deleteCopyFor", () => {
  const album: LibraryFileTarget = { scope: "album", albumId: "alb-1", name: "Talk That Talk", pathIds: [] };

  it("keeps today's text while the preview is unknown or nothing stays", () => {
    expect(deleteCopyFor(album, undefined)).toEqual(deleteCopy(album));
    expect(deleteCopyFor(album, { staying: 0, leaving: 4, onSeveralAlbums: 0 })).toEqual(deleteCopy(album));
  });

  it("says which songs stay and how many files go to the recycle bin", () => {
    const copy = deleteCopyFor(album, { staying: 2, leaving: 9, onSeveralAlbums: 0 });

    expect(copy.title).toBe("Delete the files of “Talk That Talk”?");
    expect(copy.message).toBe(
      "2 songs are also on another album in your library and stay, with their files. 9 files move to the recycle bin."
    );
    expect(copy.confirm).toBe("Delete files");
  });

  it("speaks of one song and one file in the singular", () => {
    expect(deleteCopyFor(album, { staying: 1, leaving: 1, onSeveralAlbums: 0 }).message).toBe(
      "1 song is also on another album in your library and stays, with its file. 1 file moves to the recycle bin."
    );
  });

  it("turns into removing the album when no file is deleted", () => {
    const copy = deleteCopyFor(album, { staying: 11, leaving: 0, onSeveralAlbums: 0 });

    expect(copy.title).toBe("Remove “Talk That Talk” from your library?");
    expect(copy.message).toBe(
      "11 songs are also on another album in your library and stay, with their files. No file is deleted: only this album leaves the library."
    );
    expect(copy.confirm).toBe("Remove album");
  });

  it("counts the albums of a bulk selection when none of their files is deleted", () => {
    const copy = deleteCopyFor(
      { scope: "albums", albumIds: ["a", "b"], pathIds: [] },
      { staying: 5, leaving: 0, onSeveralAlbums: 0 }
    );

    expect(copy.title).toBe("Remove 2 albums from your library?");
    expect(copy.confirm).toBe("Remove albums");
  });

  it("does not speak of albums when the deleted tracks are on one album each", () => {
    const tracks: LibraryFileTarget = { scope: "tracks", trackIds: ["a", "b"], pathIds: [] };

    expect(deleteCopyFor(tracks, { staying: 2, leaving: 0, onSeveralAlbums: 0 })).toEqual(deleteCopy(tracks));
  });

  it("says a deleted track leaves every album it is on", () => {
    const track: LibraryFileTarget = { scope: "track", trackId: "t1", title: "Aerodynamic", pathIds: [] };
    const copy = deleteCopyFor(track, { staying: 0, leaving: 0, onSeveralAlbums: 1 });

    expect(copy.title).toBe("Delete “Aerodynamic”?");
    expect(copy.message).toBe(
      "The file moves to the recycle bin and the song leaves the library and any playlist it is in. It is on more than one album in your library and leaves all of them."
    );
  });

  it("counts the selected songs that leave more than one album", () => {
    const tracks: LibraryFileTarget = { scope: "tracks", trackIds: ["a", "b", "c"], pathIds: [] };

    expect(deleteCopyFor(tracks, { staying: 0, leaving: 0, onSeveralAlbums: 1 }).message).toContain(
      "1 of these songs is on more than one album in your library and leaves all of them."
    );
    expect(deleteCopyFor(tracks, { staying: 0, leaving: 0, onSeveralAlbums: 2 }).message).toContain(
      "2 of these songs are on more than one album in your library and leave all of them."
    );
  });
});

describe("fileJobSummary", () => {
  it("reports a clean delete as a success", () => {
    expect(fileJobSummary(DELETE_JOB, FINISHED)).toEqual({
      tone: "success",
      title: "4 songs went to the recycle bin",
    });
  });

  it("reports a partial move as a warning with what made it", () => {
    expect(fileJobSummary(MOVE_JOB, { ...FINISHED, kind: "move", done: 3, failed: 1 })).toEqual({
      tone: "warning",
      title: "Moved 3 of 4 songs to Archive",
    });
  });

  it("reports a partial delete as a warning with what made it", () => {
    expect(fileJobSummary(DELETE_JOB, { ...FINISHED, done: 1, failed: 3 })).toEqual({
      tone: "warning",
      title: "1 of 4 songs went to the recycle bin",
    });
  });

  it("reports a clean move as a success naming the destination", () => {
    expect(fileJobSummary(MOVE_JOB, { ...FINISHED, kind: "move" }).tone).toBe("success");
    expect(fileJobSummary(MOVE_JOB, { ...FINISHED, kind: "move" }).title).toContain("Archive");
  });

  it("reports a move where nothing made it as an error", () => {
    expect(fileJobSummary(MOVE_JOB, { ...FINISHED, kind: "move", done: 0, failed: 4 })).toEqual({
      tone: "error",
      title: "No song was moved",
    });
  });
});

describe("jobPercent", () => {
  it("follows the processed share and starts at zero before the first answer", () => {
    expect(jobPercent(null)).toBe(0);
    expect(jobPercent({ ...FINISHED, running: true, processed: 1 })).toBe(25);
  });
});
