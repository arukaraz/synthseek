import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_PLAYLIST_SET } from "@features/discover/constants";
import type { PlaylistSetQuery } from "@hooks/api/queries/widgets/types";
import { createSetGrammar, createWidgetGrammar } from "@test/factories";
import { fireEvent, render, screen, userEvent } from "@test/test-utils";

import { SingleListSteps } from "../PlaylistSteps/SingleListSteps";

vi.mock("@hooks/api/queries/widgets/useSetGrammar", () => ({ useSetGrammar: () => ({ data: createSetGrammar() }) }));
vi.mock("@hooks/api/queries/widgets/useWidgetGrammar", () => ({
  useWidgetGrammar: () => ({ data: createWidgetGrammar() }),
}));
vi.mock("@hooks/api/queries/widgets/useWidgetHousehold", () => ({ useWidgetHousehold: () => ({ data: [] }) }));
vi.mock("@hooks/api/queries/library/useLibraryPlaylists", () => ({ useLibraryPlaylists: () => ({ items: [] }) }));
vi.mock("../../NeverInclude/NeverControls", () => ({
  NeverControls: ({ onChange }: { onChange: (never: object) => void }) => (
    <button type="button" onClick={() => onChange({ artists: ["Can"] })}>
      never-controls
    </button>
  ),
}));

const onChange = vi.fn<(set: PlaylistSetQuery) => void>();

const BASE: PlaylistSetQuery = { ...DEFAULT_PLAYLIST_SET, slots: [DEFAULT_PLAYLIST_SET.slots[0]] };

function Harness({ initial = BASE, nextAt = null }: { initial?: PlaylistSetQuery; nextAt?: Date | null }) {
  const [set, setSet] = useState(initial);
  return (
    <SingleListSteps
      set={set}
      nextAt={nextAt}
      excludeSource={null}
      onChange={(change) => {
        const next = change(set);
        onChange(next);
        setSet(next);
      }}
    />
  );
}

beforeEach(() => vi.clearAllMocks());

describe("SingleListSteps", () => {
  it("starts the list from a chip", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "Rediscover" }));

    expect(onChange.mock.lastCall?.[0].slots).toEqual([expect.objectContaining({ origin: "rediscover", param: null })]);
  });

  it("saves what never gets in", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "never-controls" }));

    expect(onChange.mock.lastCall?.[0].never).toEqual({ artists: ["Can"] });
  });

  it("offers the share of outside tracks only when the list leaves the library", async () => {
    render(<Harness />);
    expect(screen.queryByText("% from outside your library")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("radio", { name: "Add suggestions" }));

    expect(screen.getByText("% from outside your library")).toBeInTheDocument();
    expect(screen.queryByText("Remove downloads nobody kept")).not.toBeInTheDocument();
  });

  it("asks which rating keeps a download, or none", async () => {
    render(<Harness initial={{ ...BASE, outside: { mode: "download", share: 20, expireWeeks: 4 } }} />);

    expect(screen.getByText("One star is enough.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "3 stars or more" }));
    expect(onChange.mock.lastCall?.[0].outside.keepRating).toBe(3);
    expect(screen.getByText("3 stars or more keep it.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("checkbox", { name: "Kept if rated" }));
    expect(onChange.mock.lastCall?.[0].outside.keepRating).toBeNull();
    expect(screen.getByText("A rating doesn't keep a download.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("checkbox", { name: "Kept if rated" }));
    expect(onChange.mock.lastCall?.[0].outside.keepRating).toBe(1);

    await userEvent.click(screen.getByRole("checkbox", { name: "Remove downloads nobody kept" }));
    expect(onChange.mock.lastCall?.[0].outside.expireWeeks).toBeNull();
  });

  it("says when the next refresh runs only once there is one", () => {
    const { rerender } = render(<Harness />);
    expect(screen.queryByText(/your local time/)).not.toBeInTheDocument();

    rerender(<Harness nextAt={new Date("2026-12-27T06:00:00Z")} />);
    expect(screen.getByText(/your local time/)).toBeInTheDocument();
  });

  it("edits the day and the time of the refresh and how many versions are kept", () => {
    render(<Harness />);

    fireEvent.change(screen.getByLabelText("Refresh time"), { target: { value: "08:30" } });
    expect(onChange.mock.lastCall?.[0].refresh).toMatchObject({ hour: 8, minute: 30 });
    expect(screen.getByText("older versions, hidden from your library, under Versions")).toBeInTheDocument();
  });
});
