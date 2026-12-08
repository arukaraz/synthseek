import type {
  CollisionQuality,
  DropImportBatchWithFiles,
  DropImportFile,
  DropImportFileFacts,
  DropImportMatch,
  DropImportOwnTags,
} from "../types";

export function makeOwnTags(overrides: Partial<DropImportOwnTags> = {}): DropImportOwnTags {
  return {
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
    ...overrides,
  };
}

export function makeQuality(overrides: Partial<CollisionQuality> = {}): CollisionQuality {
  return { format: "mp3", lossless: false, bitrateKbps: 320, sampleRate: 44100, bitsPerSample: null, ...overrides };
}

export function makeFacts(
  tags: Partial<DropImportFileFacts["tags"]> = {},
  rest: Partial<Omit<DropImportFileFacts, "tags">> = {}
): DropImportFileFacts {
  return {
    tags: {
      title: null,
      artist: null,
      albumArtist: null,
      album: null,
      trackNumber: null,
      discNumber: null,
      year: null,
      genre: null,
      isrc: null,
      hasCover: false,
      ...tags,
    },
    quality: makeQuality(),
    sizeBytes: 8_000_000,
    ...rest,
  };
}

export function makeMatch(overrides: Partial<DropImportMatch> = {}): DropImportMatch {
  return {
    externalId: "cat:1",
    title: "Airbag",
    artist: "Radiohead",
    album: "OK Computer",
    albumArtist: "Radiohead",
    year: "1997",
    trackNumber: 1,
    discNumber: 1,
    genre: "Rock",
    isrc: null,
    durationMs: 284_000,
    coverUrl: "https://covers.test/ok.jpg",
    ...overrides,
  };
}

export function makeFile(overrides: Partial<DropImportFile> = {}): DropImportFile {
  return {
    id: "file-1",
    batch_id: "batch-1",
    original_name: "song.mp3",
    status: "imported",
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
    starting_tags: makeOwnTags(),
    group_album_id: null,
    twin_of: null,
    restorable: false,
    error: null,
    created_at: new Date("2026-12-04T10:00:00Z"),
    updated_at: new Date("2026-12-04T10:00:00Z"),
    ...overrides,
  };
}

export function makeBatch(overrides: Partial<DropImportBatchWithFiles> = {}): DropImportBatchWithFiles {
  return {
    id: "batch-1",
    user_id: "user-1",
    status: "completed",
    total_files: 0,
    imported_files: 0,
    already_in_library_files: 0,
    pending_files: 0,
    failed_files: 0,
    discarded_files: 0,
    ready_files: 0,
    can_undo: false,
    created_at: new Date("2026-12-04T10:00:00Z"),
    updated_at: new Date("2026-12-04T10:00:00Z"),
    files: [],
    ...overrides,
  };
}
