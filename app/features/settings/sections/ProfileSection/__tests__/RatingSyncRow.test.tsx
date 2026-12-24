import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

const api = vi.hoisted(() => ({
  preview: { data: undefined as unknown, isLoading: false, isError: false },
  asked: vi.fn(),
  mutate: vi.fn(),
}));

vi.mock("@hooks/api", () => ({
  useSetRatingSync: () => ({ mutate: api.mutate, isPending: false }),
  useRatingSyncPreview: (server: string) => {
    api.asked(server);
    return api.preview;
  },
}));

import { RatingSyncRow } from "../components/RatingSyncRow";

const copy = enSettings.profile.connected.ratingSync;
const LABEL = "Sync my ratings with Jellyfin";

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

beforeEach(() => {
  api.preview = {
    data: { kind: "ready", theirsOnly: 41, oursOnly: 1, conflicts: 0, likesWarning: true },
    isLoading: false,
    isError: false,
  };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const toggle = () => screen.getByRole("switch", { name: LABEL });
const region = () => screen.queryByRole("region", { name: "Before ratings sync with Jellyfin" });

describe("RatingSyncRow", () => {
  it("shows what will happen before turning on, and writes only on Turn on", async () => {
    render(<RatingSyncRow server="jellyfin" enabled={false} />);
    const user = userEvent.setup();
    expect(api.asked).not.toHaveBeenCalled();

    await user.click(toggle());

    expect(api.asked).toHaveBeenCalledWith("jellyfin");
    expect(region()).toHaveTextContent("41 tracks you rated in Jellyfin get that rating here.");
    expect(region()).toHaveTextContent("1 track you rated here gets that rating in Jellyfin.");
    expect(region()).toHaveTextContent(copy.preview.noConflicts);
    expect(region()).toHaveTextContent("No rating is removed, here or in Jellyfin.");
    expect(region()).toHaveTextContent("4 stars or more");
    expect(api.mutate).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: copy.preview.turnOn }));
    expect(api.mutate).toHaveBeenCalledWith({ server: "jellyfin", enabled: true }, expect.anything());
  });

  it("leaves the sync off when cancelled and returns focus to the switch", async () => {
    render(<RatingSyncRow server="jellyfin" enabled={false} />);
    const user = userEvent.setup();

    await user.click(toggle());
    await user.click(screen.getByRole("button", { name: copy.preview.cancel }));

    expect(region()).toBeNull();
    expect(toggle()).not.toBeChecked();
    expect(toggle()).toHaveFocus();
    expect(api.mutate).not.toHaveBeenCalled();
  });

  it("cannot be turned on while the server cannot be read", async () => {
    api.preview = { data: { kind: "unavailable", reason: "unreachable" }, isLoading: false, isError: false };
    render(<RatingSyncRow server="jellyfin" enabled={false} />);

    await userEvent.setup().click(toggle());

    expect(screen.getByRole("alert")).toHaveTextContent("Jellyfin could not be reached. Try again later.");
    expect(screen.getByRole("button", { name: copy.preview.turnOn })).toBeDisabled();
  });

  it("turns off directly, with no preview", async () => {
    render(<RatingSyncRow server="jellyfin" enabled />);

    await userEvent.setup().click(toggle());

    expect(api.mutate).toHaveBeenCalledWith({ server: "jellyfin", enabled: false });
    expect(region()).toBeNull();
  });
});
