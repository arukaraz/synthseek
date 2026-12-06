import type { DropImportBatchWithFiles, DropImportFile } from "../types";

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
    identity_conflict: null,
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
    created_at: new Date("2026-12-04T10:00:00Z"),
    updated_at: new Date("2026-12-04T10:00:00Z"),
    files: [],
    ...overrides,
  };
}
