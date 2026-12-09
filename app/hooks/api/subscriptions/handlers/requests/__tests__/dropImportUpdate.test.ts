import { QueryClient } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SubscriptionEventType,
  type DropImportBatchRow,
  type DropImportFileRow,
  type DropImportUpdatePayload,
} from "@api/__generated__/types";
import { trpc } from "@utils/trpc";
import { handleDropImportUpdate } from "../dropImportUpdate";
import { resetThrottledInvalidations } from "../../../shared/throttledInvalidation";

vi.mock("../../../../queries/requests/requestListCache", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../queries/requests/requestListCache")>()),
  trimRequestListToFirstPage: vi.fn(),
}));

type BatchWithFiles = DropImportBatchRow & { files: DropImportFileRow[] };

const cache = vi.hoisted(() => ({
  batches: new Map<string, unknown>(),
}));

const spies = vi.hoisted(() => ({
  invalidateGetBatch: vi.fn(),
  invalidateAll: vi.fn(),
  invalidateAlbums: vi.fn(),
  invalidateTracks: vi.fn(),
  invalidateCounts: vi.fn(),
}));

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({
      import: {
        getBatch: {
          invalidate: spies.invalidateGetBatch,
          setData: (input: { batchId: string }, update: (old: unknown) => unknown) => {
            cache.batches.set(input.batchId, update(cache.batches.get(input.batchId)));
          },
        },
      },
      requests: {
        list: { invalidate: spies.invalidateAll },
        summary: { invalidate: vi.fn() },
        getRecentTracks: { invalidate: vi.fn() },
        getDetail: { invalidate: vi.fn() },
      },
      music: {
        searchOverview: { invalidate: vi.fn() },
        searchPage: { invalidate: vi.fn() },
        getGenrePage: { invalidate: vi.fn() },
      },
      library: {
        getAlbums: { invalidate: spies.invalidateAlbums },
        getArtists: { invalidate: vi.fn() },
        getPlaylists: { invalidate: vi.fn() },
        getTracks: { invalidate: spies.invalidateTracks },
        getCounts: { invalidate: spies.invalidateCounts },
      },
    }),
  },
}));

function utils() {
  return trpc.useUtils();
}

const queryClient = new QueryClient();

function makeBatch(overrides: Partial<DropImportBatchRow> = {}): DropImportBatchRow {
  return {
    id: "batch-1",
    user_id: "u1",
    status: "processing",
    total_files: 3,
    imported_files: 0,
    already_in_library_files: 0,
    pending_files: 0,
    failed_files: 0,
    discarded_files: 0,
    ready_files: 0,
    can_undo: false,
    created_at: new Date(1_000),
    updated_at: new Date(2_000),
    ...overrides,
  };
}

function makeFile(overrides: Partial<DropImportFileRow> = {}): DropImportFileRow {
  return {
    id: "f1",
    batch_id: "batch-1",
    original_name: "a.mp3",
    status: "received",
    tag_title: null,
    tag_artist: null,
    tag_album: null,
    duration_ms: null,
    identified_external_id: null,
    track_request_id: null,
    cover_url: null,
    collision: null,
    collision_choice: null,
    identity_conflict: null,
    facts: null,
    match: null,
    identified_by: null,
    destination: null,
    own_tags: null,
    starting_tags: {
      title: "",
      artist: "",
      albumArtist: "",
      album: "",
      trackNumber: null,
      discNumber: null,
      year: null,
      genre: "",
      isrc: "",
      cover: "none",
    },
    group_album_id: null,
    twin_of: null,
    restorable: false,
    error: null,
    created_at: new Date(1_000),
    updated_at: new Date(2_000),
    ...overrides,
  };
}

function makeEvent(
  batch: Partial<DropImportBatchRow> = {},
  file?: DropImportFileRow,
  libraryChanged = false
): DropImportUpdatePayload {
  return {
    eventType: SubscriptionEventType.DropImportUpdate,
    batchId: "batch-1",
    batch: makeBatch(batch),
    ...(file ? { file } : {}),
    libraryChanged,
  };
}

describe("handleDropImportUpdate", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetThrottledInvalidations();
    vi.clearAllMocks();
    cache.batches.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("writes the batch and the file it names into the batch cache, and asks the server for nothing", () => {
    const second = makeFile({ id: "f2", original_name: "b.mp3" });
    cache.batches.set("batch-1", { ...makeBatch(), files: [makeFile(), second] } satisfies BatchWithFiles);
    const landed = makeFile({ status: "imported", tag_title: "Airbag", track_request_id: "tr-1" });

    handleDropImportUpdate(makeEvent({ imported_files: 1 }, landed), utils(), queryClient);

    expect(cache.batches.get("batch-1")).toEqual({ ...makeBatch({ imported_files: 1 }), files: [landed, second] });
    expect(spies.invalidateGetBatch).not.toHaveBeenCalled();
  });

  it("appends a file the batch has not seen, and leaves the files alone when the event names none", () => {
    cache.batches.set("batch-1", { ...makeBatch(), files: [makeFile()] } satisfies BatchWithFiles);
    const fresh = makeFile({ id: "f9", original_name: "z.mp3" });

    handleDropImportUpdate(makeEvent({ pending_files: 1 }), utils(), queryClient);
    expect(cache.batches.get("batch-1")).toEqual({ ...makeBatch({ pending_files: 1 }), files: [makeFile()] });

    handleDropImportUpdate(makeEvent({}, fresh), utils(), queryClient);
    expect(cache.batches.get("batch-1")).toEqual({ ...makeBatch(), files: [makeFile(), fresh] });
  });

  it("reads the rows again when the event names no file, since a row the server changed on its own travels in no event", () => {
    cache.batches.set("batch-1", { ...makeBatch(), files: [makeFile()] } satisfies BatchWithFiles);

    handleDropImportUpdate(makeEvent({ status: "review", discarded_files: 1 }), utils(), queryClient);

    expect(spies.invalidateGetBatch).toHaveBeenCalledTimes(1);
  });

  it("reads the rows once at the start of a run of events that name no file and once more at its end", () => {
    for (let index = 0; index < 40; index++) {
      handleDropImportUpdate(makeEvent({ total_files: index }), utils(), queryClient);
    }

    expect(spies.invalidateGetBatch).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1000);

    expect(spies.invalidateGetBatch).toHaveBeenCalledTimes(2);
  });

  it("leaves a cache nobody has loaded empty, so the first read still comes from the server", () => {
    handleDropImportUpdate(makeEvent({}, makeFile({ status: "importing" })), utils(), queryClient);

    expect(cache.batches.get("batch-1")).toBeUndefined();
  });

  it("refreshes requests and the library whenever the server says the library changed, whatever the file's status", () => {
    handleDropImportUpdate(makeEvent({}, makeFile({ status: "ready" }), true), utils(), queryClient);

    expect(spies.invalidateAll).toHaveBeenCalledTimes(1);
    expect(spies.invalidateTracks).toHaveBeenCalledTimes(1);
    expect(spies.invalidateCounts).toHaveBeenCalledTimes(1);
  });

  it("leaves the library alone for a file read into review that the library already held unchanged", () => {
    for (let index = 0; index < 40; index++) {
      const held = makeFile({ id: `f${index}`, status: "already_in_library" });
      handleDropImportUpdate(makeEvent({ status: "processing" }, held), utils(), queryClient);
      vi.advanceTimersByTime(1000);
    }

    expect(spies.invalidateAll).not.toHaveBeenCalled();
    expect(spies.invalidateTracks).not.toHaveBeenCalled();
    expect(spies.invalidateCounts).not.toHaveBeenCalled();
  });

  it("refreshes the library once at the start of a run of landed files and once more at its end", () => {
    for (let index = 0; index < 40; index++) {
      const landed = makeFile({ id: `f${index}`, status: "imported" });
      handleDropImportUpdate(makeEvent({}, landed, true), utils(), queryClient);
    }

    expect(spies.invalidateTracks).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1000);

    expect(spies.invalidateTracks).toHaveBeenCalledTimes(2);
  });

  it("refreshes requests and the library at once when the batch settles, even inside a run", () => {
    handleDropImportUpdate(makeEvent({}, makeFile({ status: "imported" }), true), utils(), queryClient);
    handleDropImportUpdate(makeEvent({ status: "completed", imported_files: 3 }), utils(), queryClient);

    expect(spies.invalidateAll).toHaveBeenCalledTimes(2);
    expect(spies.invalidateAlbums).toHaveBeenCalledTimes(2);
  });

  it("does not touch the library for a file that has not landed", () => {
    handleDropImportUpdate(makeEvent({}, makeFile({ status: "importing" })), utils(), queryClient);

    expect(spies.invalidateAll).not.toHaveBeenCalled();
    expect(spies.invalidateAlbums).not.toHaveBeenCalled();
  });
});
