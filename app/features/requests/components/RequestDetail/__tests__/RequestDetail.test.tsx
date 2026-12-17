import type { TrackRequest } from "@api/__generated__/types";
import { render, screen } from "@test/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeRequestListItem, makeRequestsTrack } from "../../../__tests__/factories";
import { RequestDetail } from "../RequestDetail";

const { detailQuery, heroSpy, bodySpy, detailArgs } = vi.hoisted(() => ({
  detailQuery: { data: undefined as unknown, isLoading: false, isError: false },
  heroSpy: vi.fn(),
  bodySpy: vi.fn(),
  detailArgs: vi.fn(),
}));

vi.mock("@hooks/api", () => ({
  useRequestDetail: (args: unknown) => {
    detailArgs(args);
    return { ...detailQuery, refetch: vi.fn() };
  },
}));

vi.mock("../RequestDetailHero", () => ({
  RequestDetailHero: (props: { tracks: TrackRequest[] }) => {
    heroSpy(props.tracks);
    return <div>hero</div>;
  },
}));

vi.mock("../RequestDetailBody", () => ({
  RequestDetailBody: (props: { tracks: TrackRequest[]; isResolving: boolean; hasFailed: boolean }) => {
    bodySpy(props);
    return <div>body</div>;
  },
}));

beforeEach(() => {
  detailQuery.data = undefined;
  detailQuery.isLoading = false;
  detailQuery.isError = false;
  heroSpy.mockReset();
  bodySpy.mockReset();
  detailArgs.mockReset();
});

describe("RequestDetail", () => {
  it("shows the select-a-request empty state when no request is selected", () => {
    render(<RequestDetail request={null} onBack={vi.fn()} />);

    expect(screen.getByText("Select a request")).toBeInTheDocument();
    expect(screen.queryByText("hero")).not.toBeInTheDocument();
  });

  it("composes the hero and the body for a selected request", () => {
    const request = makeRequestListItem({ id: "req-1" });
    detailQuery.data = { ...request, tracks: [makeRequestsTrack({ id: "t1" })], linked_tracks: [] };

    render(<RequestDetail request={request} onBack={vi.fn()} />);

    expect(screen.getByText("hero")).toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
  });

  it("hands the loaded tracks to the hero and the body alike", () => {
    const request = makeRequestListItem({ id: "req-1" });
    const track = makeRequestsTrack({ id: "t1" });
    detailQuery.data = { ...request, tracks: [track], linked_tracks: [] };

    render(<RequestDetail request={request} onBack={vi.fn()} />);

    expect(heroSpy).toHaveBeenCalledWith([track]);
    expect(bodySpy).toHaveBeenCalledWith(
      expect.objectContaining({ tracks: [track], isResolving: false, hasFailed: false })
    );
  });

  it("lists the songs linked from another album in their place, and keeps the hero to the request's own", () => {
    const request = makeRequestListItem({ id: "req-1" });
    const own = makeRequestsTrack({ id: "own", disc_number: 1, track_number: 2 });
    const linked = makeRequestsTrack({ id: "held", disc_number: 1, track_number: 1 });
    const home = { id: "alb-home", name: "Standard Edition", credited_artist: "Artist", total_tracks: 12 };
    detailQuery.data = { ...request, tracks: [own], linked_tracks: [{ ...linked, home_album: home }] };

    render(<RequestDetail request={request} onBack={vi.fn()} />);

    expect(heroSpy).toHaveBeenCalledWith([own]);
    expect(bodySpy).toHaveBeenCalledWith(
      expect.objectContaining({
        tracks: [linked, own],
        homes: new Map([["held", { id: "alb-home", name: "Standard Edition", artist: null, songs: null }]]),
      })
    );
  });

  it("renders the hero straight away while the tracks are still loading", () => {
    detailQuery.isLoading = true;

    render(<RequestDetail request={makeRequestListItem({ id: "req-1" })} onBack={vi.fn()} />);

    expect(screen.getByText("hero")).toBeInTheDocument();
    expect(bodySpy).toHaveBeenCalledWith(expect.objectContaining({ isResolving: true, tracks: [] }));
  });

  it("never hands the previously selected request's tracks to a newly selected one", () => {
    detailQuery.data = {
      ...makeRequestListItem({ id: "previous" }),
      tracks: [makeRequestsTrack({ id: "stale" })],
      linked_tracks: [],
    };

    render(<RequestDetail request={makeRequestListItem({ id: "current" })} onBack={vi.fn()} />);

    expect(heroSpy).toHaveBeenCalledWith([]);
    expect(bodySpy).toHaveBeenCalledWith(expect.objectContaining({ isResolving: true, tracks: [] }));
  });

  it("keeps showing a valid cached detail when a BACKGROUND refetch fails, instead of discarding it", () => {
    const request = makeRequestListItem({ id: "req-1" });
    const track = makeRequestsTrack({ id: "t1" });
    detailQuery.data = { ...request, tracks: [track], linked_tracks: [] };
    detailQuery.isError = true;

    render(<RequestDetail request={request} onBack={vi.fn()} />);

    expect(bodySpy).toHaveBeenCalledWith(expect.objectContaining({ hasFailed: false, tracks: [track] }));
  });

  it("surfaces a failed detail query instead of spinning forever", () => {
    detailQuery.isError = true;

    render(<RequestDetail request={makeRequestListItem({ id: "req-1" })} onBack={vi.fn()} />);

    expect(screen.getByText("hero")).toBeInTheDocument();
    expect(bodySpy).toHaveBeenCalledWith(expect.objectContaining({ hasFailed: true, isResolving: false }));
  });

  it("asks for the SELECTED container by its own id and content type", () => {
    const request = makeRequestListItem({ id: "pl_7", external_id: "ext-7", contentType: "playlist" });

    render(<RequestDetail request={request} onBack={vi.fn()} />);

    expect(detailArgs).toHaveBeenCalledWith({ id: "pl_7", contentType: "playlist" });
  });

  it("treats a container the server no longer returns as failed, not as loading", () => {
    detailQuery.data = null;

    render(<RequestDetail request={makeRequestListItem({ id: "req-1" })} onBack={vi.fn()} />);

    expect(bodySpy).toHaveBeenCalledWith(expect.objectContaining({ hasFailed: true, isResolving: false }));
  });
});
