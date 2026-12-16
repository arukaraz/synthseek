import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AlbumEditionOption } from "@hooks/api/queries/library/types";
import { renderWithProviders, screen } from "@test/test-utils";

interface MutateOptions {
  onSuccess?: (result: { outcome: "changed" | "busy"; moved: number; albumExternalId: string | null }) => void;
}

const editions = vi.hoisted(() => ({
  data: undefined as AlbumEditionOption[] | undefined,
  isLoading: false,
  isError: false,
  error: null as unknown,
  refetch: vi.fn(),
  asked: [] as (string | null)[],
}));
const change = vi.hoisted(() => ({
  mutate: vi.fn<(input: unknown, options?: MutateOptions) => void>(),
  isPending: false,
}));

vi.mock("@hooks/api/queries/useAlbumEditions", () => ({
  useAlbumEditionOptions: (albumId: string | null) => {
    editions.asked.push(albumId);
    return {
      data: editions.data,
      isLoading: editions.isLoading,
      isError: editions.isError,
      error: editions.error,
      refetch: editions.refetch,
    };
  },
}));

vi.mock("@hooks/api/mutations/library/useChangeAlbumEdition", () => ({
  useChangeAlbumEdition: () => ({ mutate: change.mutate, isPending: change.isPending }),
}));

import { ChangeEditionDialog } from "../ChangeEditionDialog";

function option(overrides: Partial<AlbumEditionOption>): AlbumEditionOption {
  return {
    externalId: "e13",
    name: "A Girl Like Me",
    releaseDate: "2006-04-04",
    tracks: 13,
    explicit: false,
    current: false,
    fits: 2,
    files: [],
    ...overrides,
  };
}

const FILES_ON_14 = [
  { trackId: "t1", title: "SOS", fileName: "01 SOS.flac", placedAs: "SOS" },
  { trackId: "t2", title: "Break It Off", fileName: "02 Break It Off.flac", placedAs: "Break It Off" },
  { trackId: "t3", title: "Remix", fileName: "14 Remix.flac", placedAs: "Pon de Replay (Full Phatt Remix)" },
];

const FILES_ON_13 = [
  { trackId: "t1", title: "SOS", fileName: "01 SOS.flac", placedAs: "SOS" },
  { trackId: "t2", title: "Break It Off", fileName: "02 Break It Off.flac", placedAs: "Break It Off" },
  { trackId: "t3", title: "Remix", fileName: "14 Remix.flac", placedAs: null },
];

const E14 = option({
  externalId: "e14",
  name: "A Girl Like Me",
  tracks: 14,
  current: true,
  fits: 3,
  files: FILES_ON_14,
});
const E13 = option({ externalId: "e13", tracks: 13, explicit: true, fits: 2, files: FILES_ON_13 });

const onClose = vi.fn();

function renderDialog() {
  return renderWithProviders(<ChangeEditionDialog albumId="alb-1" onClose={onClose} />);
}

describe("ChangeEditionDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    editions.data = [E14, E13];
    editions.isLoading = false;
    editions.isError = false;
    editions.error = null;
    editions.asked = [];
    change.isPending = false;
  });

  it("asks for the editions of the album and lists them, the current one marked", () => {
    renderDialog();

    expect(editions.asked).toContain("alb-1");
    expect(screen.getByText("Change album edition")).toBeInTheDocument();
    expect(screen.getByText("Which edition of the album")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /14 songs/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Where they are now")).toBeInTheDocument();
    expect(screen.getByText("3 of 3 match")).toBeInTheDocument();
    expect(screen.getByText("2 of 3 match")).toBeInTheDocument();
    expect(screen.getByText("Explicit")).toBeInTheDocument();
  });

  it("keeps Use this edition off while the current edition is the pick", () => {
    renderDialog();

    expect(screen.getByRole("button", { name: "Use this edition" })).toBeDisabled();
  });

  it("warns about the files that are not on a picked edition and says they stay as extras", async () => {
    const { user } = renderDialog();

    expect(screen.queryByText("1 file is not on this edition")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /13 songs/ }));

    expect(screen.getByText("1 file is not on this edition")).toBeInTheDocument();
    expect(
      screen.getByText("It stays in the album’s song list, marked as an extra. No file is moved or renamed.")
    ).toBeInTheDocument();
    expect(screen.getByText("Stays with the album")).toBeInTheDocument();
    expect(screen.getByText("extra")).toBeInTheDocument();
  });

  it("lists each file with the song it takes on the picked edition", async () => {
    const { user } = renderDialog();

    expect(screen.getByText("Your files and their song on the album")).toBeInTheDocument();
    expect(screen.getByText("Pon de Replay (Full Phatt Remix)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /13 songs/ }));

    expect(screen.queryByText("Pon de Replay (Full Phatt Remix)")).not.toBeInTheDocument();
    expect(screen.getByText("01 SOS.flac")).toBeInTheDocument();
  });

  it("changes the edition to the picked one, and closes once the server says it changed", async () => {
    const { user } = renderDialog();

    await user.click(screen.getByRole("button", { name: /13 songs/ }));
    await user.click(screen.getByRole("button", { name: "Use this edition" }));

    expect(change.mutate).toHaveBeenCalledWith({ albumId: "alb-1", externalId: "e13" }, expect.anything());
    expect(onClose).not.toHaveBeenCalled();

    change.mutate.mock.calls.at(-1)?.[1]?.onSuccess?.({ outcome: "changed", moved: 3, albumExternalId: "e13" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("stays open when another file operation is running", async () => {
    const { user } = renderDialog();

    await user.click(screen.getByRole("button", { name: /13 songs/ }));
    await user.click(screen.getByRole("button", { name: "Use this edition" }));
    change.mutate.mock.calls.at(-1)?.[1]?.onSuccess?.({ outcome: "busy", moved: 0, albumExternalId: null });

    expect(onClose).not.toHaveBeenCalled();
  });

  it("shows a loading state while the editions come in", () => {
    editions.data = undefined;
    editions.isLoading = true;
    renderDialog();

    expect(screen.getByText("Loading the editions of this album")).toBeInTheDocument();
    expect(screen.queryByText("Which edition of the album")).not.toBeInTheDocument();
  });

  it("says so when the catalog lists no edition", () => {
    editions.data = [];
    renderDialog();

    expect(screen.getByText("The catalog lists no edition of this album right now.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Use this edition" })).toBeDisabled();
  });

  it("offers a retry when the editions could not be loaded", async () => {
    editions.data = undefined;
    editions.isError = true;
    editions.error = new Error("boom");
    const { user } = renderDialog();

    expect(screen.getByText("The editions could not be loaded")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(editions.refetch).toHaveBeenCalledTimes(1);
  });

  it("names the catalog when it is the one not answering", () => {
    editions.data = undefined;
    editions.isError = true;
    editions.error = { data: { appCode: "CATALOG_UNAVAILABLE" } };
    renderDialog();

    expect(screen.getByText("The music catalog is not answering")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("closes from Cancel", async () => {
    const { user } = renderDialog();

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
