import { beforeEach, describe, expect, it, vi } from "vitest";

import type {
  LibraryTrackItem,
  LocalLinkPreview,
  LocalSongCopy,
  LocalTrackCandidate,
  LocalTrackTags,
} from "@hooks/api/queries/library/types";
import { act, fireEvent, renderWithProviders, screen, within } from "@test/test-utils";

import type { LibraryLocalRequest } from "../../../types";

interface MutateOptions {
  onSuccess?: () => void;
}

type Mutate = (input: unknown, options?: MutateOptions) => void;

const api = vi.hoisted(() => ({
  candidates: { data: undefined as unknown, isLoading: false, isError: false },
  candidateArgs: vi.fn(),
  preview: { data: undefined as unknown, isError: false, error: null as unknown },
  previewArgs: vi.fn(),
  tags: { data: undefined as unknown, isError: false, error: null as unknown },
  link: vi.fn<Mutate>(),
  join: vi.fn<Mutate>(),
  editTags: vi.fn<Mutate>(),
  upload: vi.fn(async (_trackId: string, _image: File) => true),
}));
const auth = vi.hoisted(() => ({ role: "trusted" }));
const toasts = vi.hoisted(() => ({ success: vi.fn() }));

vi.mock("@hooks/api", () => ({
  useLocalTrackCandidates: (trackId: string, query: string) => {
    api.candidateArgs(trackId, query);
    return api.candidates;
  },
  useLocalLinkPreview: (trackId: string, externalId: string) => {
    api.previewArgs(trackId, externalId);
    return api.preview;
  },
  useLocalTrackTags: () => api.tags,
  useLinkLocalTrack: () => ({ mutate: api.link, isPending: false }),
  useJoinLocalTrack: () => ({ mutate: api.join, isPending: false }),
  useEditLocalTags: () => ({ mutate: api.editTags, isPending: false }),
  useLocalCoverUpload: () => ({ upload: api.upload, isUploading: false }),
}));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: false, currentUser: { id: "u1", role: auth.role }, isLoading: false }),
}));

vi.mock("sonner", () => ({ toast: toasts }));

import { LocalTrackFlow } from "../LocalTrackFlow";

function track(overrides?: Partial<LibraryTrackItem>): LibraryTrackItem {
  return {
    id: "trk-1",
    external_id: "local:1",
    title: "Tren de Medianoche (Demo)",
    artist: "Sol Baena",
    status: "complete",
    source: "audio file",
    local: true,
    tagsEditable: true,
    format: "flac",
    request_type: "track",
    bitrate: 1411,
    file_bitrate: 900,
    file_format: "flac",
    playable: true,
    sources: [],
    duration_ms: 207000,
    track_number: 0,
    disc_number: 1,
    explicit: false,
    album_id: "alb-1",
    albumName: "",
    albumArt: null,
    genres: [],
    playlistIds: [],
    replayGain: { trackGain: null, albumGain: null, trackPeak: null, albumPeak: null },
    libraryPath: { id: "music", label: "Music" },
    created_at: new Date("2026-12-01T00:00:00.000Z"),
    completed_at: null,
    ...overrides,
  };
}

function candidate(overrides?: Partial<LocalTrackCandidate>): LocalTrackCandidate {
  return {
    trackId: "cat-1",
    title: "Tren de Medianoche",
    artist: "Sol Baena",
    albumName: "Marzo",
    image: null,
    durationSeconds: 208,
    hasPreview: false,
    fit: "same",
    inLibrary: false,
    ...overrides,
  };
}

function copy(overrides?: Partial<LocalSongCopy>): LocalSongCopy {
  return { format: "mp3", bitrateKbps: 128, durationMs: 208000, ...overrides };
}

function preview(overrides?: Partial<LocalLinkPreview>): LocalLinkPreview {
  return {
    song: {
      trackId: "cat-1",
      title: "Tren de Medianoche",
      artist: "Sol Baena",
      albumName: "Marzo",
      image: null,
      durationSeconds: 208,
      hasPreview: false,
      fit: "same",
    },
    now: {
      title: "Tren de Medianoche (Demo)",
      artist: "Sol Baena",
      album: "",
      trackNumber: null,
      year: null,
      genre: "",
      cover: true,
    },
    after: {
      title: "Tren de Medianoche",
      artist: "Sol Baena",
      album: "Marzo",
      trackNumber: 4,
      year: 2021,
      genre: "Pop",
      cover: true,
    },
    own: copy({ format: "flac", bitrateKbps: 900, durationMs: 207000 }),
    existing: null,
    ...overrides,
  };
}

function tags(overrides?: Partial<LocalTrackTags>): LocalTrackTags {
  return {
    title: "Tren de Medianoche (Demo)",
    artist: "Sol Baena",
    albumArtist: "",
    album: "",
    trackNumber: null,
    discNumber: null,
    year: null,
    genre: "",
    isrc: "",
    cover: "file",
    ...overrides,
  };
}

const onClose = vi.fn();

function open(kind: LibraryLocalRequest["kind"], item: LibraryTrackItem = track()) {
  return renderWithProviders(<LocalTrackFlow request={{ kind, item }} onClose={onClose} />);
}

function found(...candidates: LocalTrackCandidate[]) {
  api.candidates = { data: { candidates, fromLink: false }, isLoading: false, isError: false };
}

function lineOf(title: string) {
  const line = screen.getByText(title).closest("li");
  if (line === null) throw new Error(`no song line for ${title}`);
  return within(line);
}

function succeed(mutate: typeof api.link) {
  const options = mutate.mock.calls[0]?.[1];
  if (options?.onSuccess === undefined) throw new Error("the mutation was called without a success step");
  act(() => options.onSuccess?.());
}

async function pick(user: ReturnType<typeof open>["user"], title: string) {
  await user.click(lineOf(title).getByRole("button", { name: "This one" }));
}

function rowOf(label: string): string[] {
  const row = screen.getByRole("rowheader", { name: label }).closest("tr");
  if (row === null) throw new Error(`no row for ${label}`);
  return within(row)
    .getAllByRole("cell")
    .map((cell) => cell.textContent ?? "");
}

beforeEach(() => {
  vi.clearAllMocks();
  api.candidates = { data: undefined, isLoading: false, isError: false };
  api.preview = { data: undefined, isError: false, error: null };
  api.tags = { data: undefined, isError: false, error: null };
  api.upload.mockResolvedValue(true);
  auth.role = "trusted";
});

describe("with nothing asked", () => {
  it("draws no dialog", () => {
    renderWithProviders(<LocalTrackFlow request={null} onClose={onClose} />);

    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("finding a local song in the catalog", () => {
  it("shows the song with its origin and searches for it without what is in parentheses", () => {
    found();
    open("find");

    expect(screen.getByRole("dialog", { name: "Find it in the catalog" })).toBeInTheDocument();
    expect(lineOf("Tren de Medianoche (Demo)").getAllByText("Audio file").length).toBeGreaterThan(0);
    expect(screen.getByRole("searchbox")).toHaveValue("Sol Baena Tren de Medianoche");
    expect(api.candidateArgs).toHaveBeenLastCalledWith("trk-1", "Sol Baena Tren de Medianoche");
    expect(screen.getByText("No results.")).toBeInTheDocument();
  });

  it("marks only the song the library already has", () => {
    found(
      candidate(),
      candidate({ trackId: "cat-2", title: "Tren (En Vivo)", fit: "different_version", inLibrary: true })
    );
    open("find");

    expect(lineOf("Tren (En Vivo)").getAllByText("in your library").length).toBeGreaterThan(0);
    expect(lineOf("Tren (En Vivo)").getAllByText("different version").length).toBeGreaterThan(0);
    expect(lineOf("Tren de Medianoche").queryByText("in your library")).toBeNull();
    expect(lineOf("Tren de Medianoche").getAllByText("same song").length).toBeGreaterThan(0);
  });

  it("closes from its footer without picking anything", async () => {
    found(candidate());
    const { user } = open("find");

    await user.click(within(screen.getByRole("dialog")).getAllByRole("button", { name: "Close" })[0]);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(api.link).not.toHaveBeenCalled();
  });

  it("waits for what the pick would change, and says when that cannot be read", async () => {
    found(candidate());
    const view = open("find");
    await pick(view.user, "Tren de Medianoche");

    expect(api.previewArgs).toHaveBeenLastCalledWith("trk-1", "cat-1");
    expect(screen.getByText("Tren de Medianoche · Sol Baena · Marzo")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();

    api.preview = { data: undefined, isError: true, error: new Error("catalog down") };
    view.rerender(<LocalTrackFlow request={{ kind: "find", item: track() }} onClose={onClose} />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
  });

  it("goes back to the search with what was typed", async () => {
    found(candidate());
    api.preview = { data: preview(), isError: false, error: null };
    const { user } = open("find");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "tren medianoche" } });
    await pick(user, "Tren de Medianoche");
    expect(screen.queryByRole("searchbox")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByRole("searchbox")).toHaveValue("tren medianoche");
  });
});

describe("matching to a song the library does not have", () => {
  it("shows what changes and saves the match", async () => {
    found(candidate());
    api.preview = { data: preview(), isError: false, error: null };
    const { user } = open("find");
    await pick(user, "Tren de Medianoche");

    expect(screen.getByText("This is what changes when you save.")).toBeInTheDocument();
    expect(screen.getByText("It becomes")).toBeInTheDocument();
    expect(rowOf("Artist")).toEqual(["Sol Baena", "=matches", "Sol Baena"]);
    expect(rowOf("Album")).toEqual(["empty", "≠differs", "Marzo"]);
    expect(rowOf("Track")).toEqual(["empty", "≠differs", "4"]);
    expect(rowOf("Year")).toEqual(["empty", "≠differs", "2021"]);
    expect(rowOf("Cover")).toEqual(["The one in the file", "≠differs", "From the catalog"]);

    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(api.link.mock.calls[0]?.[0]).toEqual({ trackId: "trk-1", externalId: "cat-1" });
    expect(onClose).not.toHaveBeenCalled();

    succeed(api.link);

    expect(toasts.success).toHaveBeenCalledWith("Matched to Tren de Medianoche");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows a fact the catalog does not have as empty", async () => {
    found(candidate());
    const given = preview();
    api.preview = {
      data: { ...given, now: { ...given.now, genre: "Demo" }, after: { ...given.after, genre: "", cover: false } },
      isError: false,
      error: null,
    };
    const { user } = open("find");
    await pick(user, "Tren de Medianoche");

    expect(rowOf("Genre")).toEqual(["Demo", "≠differs", "empty"]);
    expect(rowOf("Cover")).toEqual(["The one in the file", "≠differs", "empty"]);
  });
});

describe("picking a song the library already has", () => {
  function held(overrides?: Partial<NonNullable<LocalLinkPreview["existing"]>>) {
    found(candidate({ inLibrary: true }));
    api.preview = {
      data: preview({ existing: { trackId: "trk-9", busy: false, copy: copy(), ...overrides } }),
      isError: false,
      error: null,
    };
  }

  it("compares the two files and joins them keeping the one chosen", async () => {
    held();
    const { user } = open("find");
    await pick(user, "Tren de Medianoche");

    expect(screen.getByText("You already have this song")).toBeInTheDocument();
    expect(rowOf("Format")).toEqual(["MP3", "≠differs", "FLAC"]);
    expect(rowOf("Quality")).toEqual(["128 kbps", "≠differs", "Lossless"]);
    expect(rowOf("Length")).toEqual(["3:28", "≠differs", "3:27"]);
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Keep old" }));
    await user.click(screen.getByRole("button", { name: "Use new" }));

    expect(api.join.mock.calls.map(([input]) => input)).toEqual([
      { trackId: "trk-1", externalId: "cat-1", keep: "old" },
      { trackId: "trk-1", externalId: "cat-1", keep: "new" },
    ]);

    succeed(api.join);

    expect(toasts.success).toHaveBeenCalledWith("Joined with Tren de Medianoche");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("tells a member to ask someone who can join", async () => {
    auth.role = "member";
    held();
    const { user } = open("find");
    await pick(user, "Tren de Medianoche");

    expect(screen.getByText("Ask an admin or a trusted member")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Keep old" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Use new" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Join them" })).toBeNull();
  });

  it("holds the join while the library's song is still downloading", async () => {
    held({ busy: true, copy: null });
    const { user } = open("find");
    await pick(user, "Tren de Medianoche");

    expect(screen.getByText("The one you have is still downloading")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Join them" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Use new" })).toBeNull();
  });

  it("joins with one button when the library's song has no file to choose against", async () => {
    held({ copy: null });
    const { user } = open("find");
    await pick(user, "Tren de Medianoche");

    expect(rowOf("Format")).toEqual(["No file yet", "≠differs", "FLAC"]);
    expect(screen.queryByRole("button", { name: "Keep old" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Join them" }));

    expect(api.join.mock.calls[0]?.[0]).toEqual({ trackId: "trk-1", externalId: "cat-1", keep: "new" });
  });
});

describe("editing the tags of a local song", () => {
  function loaded(overrides?: Partial<LocalTrackTags>) {
    api.tags = {
      data: { fileName: "tren de medianoche demo.flac", tags: tags(overrides) },
      isError: false,
      error: null,
    };
  }

  function coverSelect(): HTMLSelectElement {
    const select = screen.getByRole("combobox", { name: "Cover" });
    if (!(select instanceof HTMLSelectElement)) throw new Error("the cover choice is not a select");
    return select;
  }

  function chooseImage(image: File) {
    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    if (input === null) throw new Error("the editor has no image input");
    fireEvent.change(input, { target: { files: [image] } });
  }

  const IMAGE = new File(["img"], "cover.png", { type: "image/png" });

  it("waits for the tags, and says when the file cannot be edited", () => {
    const view = open("tags");

    expect(screen.getByRole("dialog", { name: "Edit tags" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Title" })).toBeNull();
    expect(screen.getByRole("button", { name: "Save tags" })).toBeDisabled();

    api.tags = { data: undefined, isError: true, error: new Error("shared file") };
    view.rerender(<LocalTrackFlow request={{ kind: "tags", item: track() }} onClose={onClose} />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save tags" })).toBeDisabled();
  });

  it("names the file and saves what was typed, with no image to send", async () => {
    loaded();
    const { user } = open("tags");

    expect(screen.getByText("tren de medianoche demo.flac")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue("Tren de Medianoche (Demo)");

    fireEvent.change(screen.getByRole("textbox", { name: "Album" }), { target: { value: "Ensayos" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Year" }), { target: { value: "2019" } });
    await user.click(screen.getByRole("button", { name: "Save tags" }));

    expect(api.editTags.mock.calls[0]?.[0]).toEqual({
      trackId: "trk-1",
      tags: tags({ album: "Ensayos", year: 2019 }),
    });
    expect(onClose).not.toHaveBeenCalled();

    succeed(api.editTags);
    await act(async () => undefined);

    expect(api.upload).not.toHaveBeenCalled();
    expect(toasts.success).toHaveBeenCalledWith("Tags saved");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("refuses to save a song with no title", () => {
    loaded();
    open("tags");
    expect(screen.queryByText("It needs a title and an artist.")).toBeNull();

    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), { target: { value: "  " } });

    expect(screen.getByText("It needs a title and an artist.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save tags" })).toBeDisabled();
  });

  it("offers the file's own cover only when the file has one", () => {
    loaded({ cover: "none" });
    open("tags");

    expect(within(coverSelect()).queryByRole("option", { name: "The one in the file" })).toBeNull();
    expect(coverSelect()).toHaveValue("none");
  });

  it("saves the tags first and then sends the image that was chosen", async () => {
    loaded();
    const { user } = open("tags");
    chooseImage(IMAGE);
    expect(coverSelect()).toHaveValue("image");

    await user.click(screen.getByRole("button", { name: "Save tags" }));

    expect(api.editTags.mock.calls[0]?.[0]).toEqual({ trackId: "trk-1", tags: tags({ cover: "image" }) });
    expect(api.upload).not.toHaveBeenCalled();

    succeed(api.editTags);
    await act(async () => undefined);

    expect(api.upload).toHaveBeenCalledWith("trk-1", IMAGE);
    expect(toasts.success).toHaveBeenCalledWith("Tags saved");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("stays open when the image is refused", async () => {
    api.upload.mockResolvedValue(false);
    loaded();
    const { user } = open("tags");
    chooseImage(IMAGE);
    await user.click(screen.getByRole("button", { name: "Save tags" }));
    succeed(api.editTags);
    await act(async () => undefined);

    expect(api.upload).toHaveBeenCalledTimes(1);
    expect(toasts.success).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("drops the chosen image when another cover is picked", async () => {
    loaded();
    const { user } = open("tags");
    chooseImage(IMAGE);
    fireEvent.change(coverSelect(), { target: { value: "none" } });

    await user.click(screen.getByRole("button", { name: "Save tags" }));
    succeed(api.editTags);
    await act(async () => undefined);

    expect(api.editTags.mock.calls[0]?.[0]).toEqual({ trackId: "trk-1", tags: tags({ cover: "none" }) });
    expect(api.upload).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
