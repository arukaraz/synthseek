import { Reorder } from "framer-motion";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders, screen } from "@test/test-utils";

import { CURRENT_ROW_ATTR } from "../constants";
import { WorkshopTrackRow } from "../WorkshopTrackRow";
import type { WorkshopTrack, WorkshopTrackRowProps } from "../types";

const TRACK: WorkshopTrack = {
  externalId: "ext-a",
  title: "Title a",
  artist: "Artist",
  artistExternalId: null,
  durationMs: 60_000,
  trackNumber: 1,
  discNumber: 1,
  plays: null,
  hasPreview: false,
  album: null,
  inLibrary: true,
  requestId: "a",
  slskd_request_id: null,
  status: "complete",
  failureReason: null,
  extra: false,
};

function row(overrides: Partial<WorkshopTrackRowProps>) {
  const props: WorkshopTrackRowProps = {
    track: TRACK,
    position: 1,
    presence: "absent",
    editable: true,
    selected: false,
    onSelect: vi.fn(),
    onRemove: vi.fn(),
    onNudge: vi.fn(),
    onDrop: vi.fn(),
    onArtistNavigate: vi.fn(),
    onRetry: vi.fn(),
    isRetrying: false,
    ...overrides,
  };
  renderWithProviders(
    props.editable ? (
      <Reorder.Group as="ul" axis="y" values={[TRACK.requestId]} onReorder={vi.fn()}>
        <WorkshopTrackRow {...props} />
      </Reorder.Group>
    ) : (
      <ul>
        <WorkshopTrackRow {...props} />
      </ul>
    )
  );
  return screen.getByRole("listitem");
}

describe("the mark the list follows", () => {
  it.each(["playing", "paused"] as const)("is on a row that can be edited while its track is %s", (presence) => {
    expect(row({ presence, editable: true })).toHaveAttribute(CURRENT_ROW_ATTR);
  });

  it.each(["playing", "paused"] as const)("is on a row of a locked playlist while its track is %s", (presence) => {
    expect(row({ presence, editable: false })).toHaveAttribute(CURRENT_ROW_ATTR);
  });

  it.each([[true], [false]])("is absent from a row whose track is not the current one (editable: %s)", (editable) => {
    expect(row({ presence: "absent", editable })).not.toHaveAttribute(CURRENT_ROW_ATTR);
  });
});
