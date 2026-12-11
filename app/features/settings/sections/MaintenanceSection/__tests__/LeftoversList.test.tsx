import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import {
  createErrorQuery,
  createLoadingQuery,
  createMockMutation,
  createMockQuery,
  type MockQueryResult,
} from "@test/mocks/trpc.mock";

interface Leftovers {
  files: { path: string; sizeBytes: number; modifiedAt: Date }[];
  fileCount: number;
  sizeBytes: number;
  truncated: boolean;
  waitingForDownloads: boolean;
}

const MIB = 1024 * 1024;

const deleteLeftover = createMockMutation();
let leftoversQuery: MockQueryResult<Leftovers>;
const enabledWith = vi.hoisted(() => ({ value: null as boolean | null }));

vi.mock("@hooks/api/mutations/settings/useDownloadsFolder", () => ({
  useDeleteLeftover: () => deleteLeftover,
}));

vi.mock("@hooks/api/queries/useDiskUsage", () => ({
  useLeftovers: (enabled: boolean) => {
    enabledWith.value = enabled;
    return leftoversQuery;
  },
}));

import { LeftoversList } from "../LeftoversList";

const copy = enSettings.maintenance.disk.temp.leftovers;

function listing(over: Partial<Leftovers> = {}) {
  leftoversQuery = createMockQuery<Leftovers>({
    files: [
      { path: "Live set 2019.mkv", sizeBytes: 300 * MIB, modifiedAt: new Date("2026-11-04T04:15:00") },
      {
        path: "Artist A - First Album (2019)/04 - Track four.flac",
        sizeBytes: 32 * MIB,
        modifiedAt: new Date("2026-06-04T04:15:00"),
      },
    ],
    fileCount: 2,
    sizeBytes: 332 * MIB,
    truncated: false,
    waitingForDownloads: false,
    ...over,
  });
}

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  enabledWith.value = null;
});

describe("LeftoversList", () => {
  it("renders nothing and asks the server for nothing while closed", () => {
    listing();
    const { container } = render(<LeftoversList open={false} />);

    expect(enabledWith.value).toBe(false);
    expect(container).toBeEmptyDOMElement();
  });

  it("asks the server once opened", () => {
    listing();
    render(<LeftoversList open />);

    expect(enabledWith.value).toBe(true);
  });

  it("shows each file by name with its folder, size and month", () => {
    listing();
    render(<LeftoversList open />);

    expect(screen.getByText("Live set 2019.mkv")).toBeInTheDocument();
    expect(screen.getByText("300.0 MB")).toBeInTheDocument();
    expect(screen.getByText("Nov 2026")).toBeInTheDocument();
    expect(screen.getByText("04 - Track four.flac")).toBeInTheDocument();
    expect(screen.getByText("Artist A - First Album (2019)/")).toBeInTheDocument();
    expect(screen.getByText("Jun 2026")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: copy.delete.action })).toHaveLength(2);
  });

  it("says how many are shown of how many when the list was cut", () => {
    listing({ truncated: true, fileCount: 1234 });
    render(<LeftoversList open />);

    expect(screen.getByText("Showing the 2 largest of 1,234 files.")).toBeInTheDocument();
  });

  it("says nothing about a cut list when every file is shown", () => {
    listing();
    render(<LeftoversList open />);

    expect(screen.queryByText(/Showing the/)).not.toBeInTheDocument();
  });

  it("hides the list behind the waiting line while a download is running", () => {
    listing({ waitingForDownloads: true, files: [], fileCount: 0, sizeBytes: 0 });
    render(<LeftoversList open />);

    expect(screen.getByText(copy.waiting)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: copy.delete.action })).not.toBeInTheDocument();
  });

  it("asks first, naming the file and its size, and deletes by the file's own path", async () => {
    listing();
    render(<LeftoversList open />);

    await userEvent.click(screen.getAllByRole("button", { name: copy.delete.action })[1]);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(copy.delete.confirmTitle)).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "Artist A - First Album (2019)/04 - Track four.flac (32.0 MB) is deleted from the downloads folder for good. It does not go to the recycle bin."
      )
    ).toBeInTheDocument();
    expect(deleteLeftover.mutate).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole("button", { name: copy.delete.confirm }));

    expect(deleteLeftover.mutate).toHaveBeenCalledTimes(1);
    expect(deleteLeftover.mutate).toHaveBeenCalledWith({ path: "Artist A - First Album (2019)/04 - Track four.flac" });
  });

  it("deletes nothing when the dialog is cancelled", async () => {
    listing();
    render(<LeftoversList open />);

    await userEvent.click(screen.getAllByRole("button", { name: copy.delete.action })[0]);
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: /cancel/i }));

    expect(deleteLeftover.mutate).not.toHaveBeenCalled();
  });

  it("locks the Delete buttons while a delete is running", () => {
    listing();
    deleteLeftover.isPending = true;
    render(<LeftoversList open />);

    screen.getAllByRole("button", { name: copy.delete.action }).forEach((button) => expect(button).toBeDisabled());
    deleteLeftover.isPending = false;
  });

  it("shows the loading and error states", () => {
    leftoversQuery = createLoadingQuery<Leftovers>();
    const { unmount } = render(<LeftoversList open />);
    expect(screen.queryByRole("button", { name: copy.delete.action })).not.toBeInTheDocument();
    unmount();

    leftoversQuery = createErrorQuery<Leftovers>(new Error("boom"));
    render(<LeftoversList open />);
    expect(screen.getByText(copy.loadError)).toBeInTheDocument();
  });
});
