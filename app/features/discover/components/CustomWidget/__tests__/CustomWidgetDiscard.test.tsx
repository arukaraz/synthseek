import { afterEach, describe, expect, it, vi } from "vitest";

import type { FeedQuery, WidgetResult } from "@hooks/api/queries/widgets/types";
import { createFeedArtistResult, createFeedArtistRow, createWidget, createWidgetPreset } from "@test/factories";
import { fireEvent, renderWithProviders, screen } from "@test/test-utils";

import { BuiltinWidget } from "../BuiltinWidget";
import { StagedWidgetsContext } from "../context";
import { CustomWidget } from "../CustomWidget";

const { dataQuery, previewQuery, builtinQuery, presetsQuery, discardMutate, resetMutate, pending } = vi.hoisted(() => ({
  dataQuery: vi.fn(),
  previewQuery: vi.fn(),
  builtinQuery: vi.fn(),
  presetsQuery: vi.fn(),
  discardMutate: vi.fn(),
  resetMutate: vi.fn(),
  pending: { discard: false, ids: [] as string[] },
}));

vi.mock("@hooks/api/queries/widgets/useWidgetData", () => ({
  useWidgetData: (_widget: unknown, _timeZone: string, enabled: boolean) => dataQuery(enabled),
}));
vi.mock("@hooks/api/queries/widgets/useWidgetPreview", () => ({
  useWidgetPreview: (draft: unknown) => previewQuery(draft),
}));
vi.mock("@hooks/api/queries/widgets/useBuiltinWidgetData", () => ({
  useBuiltinWidgetData: (builtin: string) => builtinQuery(builtin),
}));
vi.mock("@hooks/api/queries/widgets/useWidgetPresets", () => ({ useWidgetPresets: () => presetsQuery() }));
vi.mock("@hooks/api/mutations/widgets/useArtistDiscards", () => ({
  useDiscardArtists: () => ({
    mutate: discardMutate,
    isPending: pending.discard,
    variables: pending.discard ? { ids: pending.ids } : undefined,
  }),
  useResetDiscardedArtists: () => ({ mutate: resetMutate, isPending: false }),
}));
vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: true, currentUser: { role: "admin" } }),
}));
vi.mock("@hooks/ui/useEntityPlayback", () => ({
  useEntityPlayback: () => ({ playEntity: vi.fn(), shuffleEntity: vi.fn(), startRadio: vi.fn() }),
}));
vi.mock("@features/search/components/ContentRequestFlow", () => ({
  useContentRequestFlow: () => ({ openForTarget: vi.fn(), requestResult: vi.fn() }),
}));
vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src }: { src: string }) => <img src={src} alt="" />,
}));

const RELATED: FeedQuery = {
  type: "feed",
  source: "catalog.related",
  params: { seed: { kind: "myTopArtists", n: 10, days: 90 } },
  rules: { all: [{ field: "inLibrary", op: "is", value: false }] },
  pick: { by: "rank", order: "asc", limit: 12, random: null },
};

const ROWS = Array.from({ length: 6 }, (_, index) =>
  createFeedArtistRow({ id: `r${index}`, name: `Artist ${index}`, catalogArtistId: `cat-${index}` })
);

function relatedWidget(block: "spotlight" | "list" = "spotlight") {
  return createWidget({
    meta: { name: "Next up", description: "", icon: "users", accent: "explore", visibility: "private" },
    query: RELATED,
    view: { block, action: "open" },
  });
}

function show(result: WidgetResult, block: "spotlight" | "list" = "spotlight", size: "S" | "XL" = "XL") {
  dataQuery.mockReturnValue({ data: result, isLoading: false, isError: false });
  renderWithProviders(<CustomWidget widget={relatedWidget(block)} status="ready" size={size} />);
}

function showBuiltin(preview: boolean) {
  const { id: _id, ...draft } = relatedWidget();
  presetsQuery.mockReturnValue({
    data: [createWidgetPreset({ key: "artistsForYou", builtin: "artistsNext", draft })],
  });
  builtinQuery.mockReturnValue({
    data: createFeedArtistResult(ROWS, { discarded: 0 }),
    isLoading: false,
    isError: false,
  });
  renderWithProviders(
    <BuiltinWidget builtin="artistsNext" title="Artists you might want next" preview={preview} size="XL" info="" />
  );
}

async function openMenu() {
  fireEvent.pointerDown(screen.getByRole("button", { name: "More options for Next up" }), {
    button: 0,
    pointerType: "mouse",
  });
  return screen.findByRole("menuitem", { name: /Reset/ });
}

afterEach(() => {
  vi.clearAllMocks();
  pending.discard = false;
  pending.ids = [];
});

describe("related artists a member can discard", () => {
  it("discards one artist from the X on its card", () => {
    show(createFeedArtistResult(ROWS, { discarded: 0 }));

    fireEvent.click(screen.getByRole("button", { name: "Discard Artist 1" }));

    expect(discardMutate).toHaveBeenCalledWith({ ids: ["cat-1"] });
  });

  it("discards every artist on view, and only those, with Discard all", () => {
    show(createFeedArtistResult(ROWS, { discarded: 0 }));

    fireEvent.click(screen.getByRole("button", { name: "Discard all shown" }));

    expect(discardMutate).toHaveBeenCalledWith({ ids: ["cat-0", "cat-1", "cat-2", "cat-3"] });
  });

  it("moves Discard all into the widget menu on a small widget, still for the artists on view", async () => {
    show(createFeedArtistResult(ROWS, { discarded: 0 }), "spotlight", "S");

    expect(screen.queryByRole("button", { name: "Discard all shown" })).not.toBeInTheDocument();
    await openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Discard all shown" }));

    expect(discardMutate).toHaveBeenCalledWith({ ids: ["cat-0", "cat-1"] });
  });

  it("sends nothing while a discard is still on its way", () => {
    pending.discard = true;
    show(createFeedArtistResult(ROWS, { discarded: 0 }));

    fireEvent.click(screen.getByRole("button", { name: "Discard Artist 1" }));

    expect(screen.getByRole("button", { name: "Discard all shown" })).toBeDisabled();
    expect(discardMutate).not.toHaveBeenCalled();
  });

  it("covers only the discarded card while another artist is found for it", () => {
    pending.discard = true;
    pending.ids = ["cat-1"];
    show(createFeedArtistResult(ROWS, { discarded: 0 }));

    expect(screen.getAllByRole("status", { name: "Finding another artist" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Discard Artist 1" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Discard Artist 2" })).toBeEnabled();
  });

  it("resets the discarded artists from the widget menu", async () => {
    show(createFeedArtistResult(ROWS, { discarded: 3 }));

    fireEvent.click(await openMenu());

    expect(resetMutate).toHaveBeenCalled();
  });

  it("offers no reset while nothing is discarded", async () => {
    show(createFeedArtistResult(ROWS, { discarded: 0 }));

    expect(await openMenu()).toHaveAttribute("data-disabled");
  });

  it("says every suggestion is discarded and stops Discard all once none is left", () => {
    show(createFeedArtistResult([], { discarded: 12 }));

    expect(screen.getByText(/You discarded every suggestion/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discard all shown" })).toBeDisabled();
  });

  it("reads an empty source without discards as plain empty", () => {
    show(createFeedArtistResult([], { discarded: 0 }));

    expect(screen.queryByText(/You discarded every suggestion/)).not.toBeInTheDocument();
  });

  it("names the seed's days under a widget with no description", () => {
    show(createFeedArtistResult(ROWS, { discarded: 0 }));

    expect(screen.getByText("Similar to what you play over the last 90 days")).toBeInTheDocument();
  });

  it("keeps only the reset on a look that draws no X", async () => {
    show(createFeedArtistResult(ROWS, { discarded: 2 }), "list");

    expect(screen.queryByRole("button", { name: "Discard all shown" })).not.toBeInTheDocument();
    expect(await openMenu()).not.toHaveAttribute("data-disabled");
  });

  it("offers no discard on a source that keeps no discards", () => {
    show(createFeedArtistResult(ROWS));

    expect(screen.queryByRole("button", { name: "Discard Artist 1" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard all shown" })).not.toBeInTheDocument();
  });

  it("offers no discard in a widget still staged from a template", () => {
    previewQuery.mockReturnValue({
      data: createFeedArtistResult(ROWS, { discarded: 0 }),
      isLoading: false,
      isError: false,
    });
    dataQuery.mockReturnValue({ data: undefined, isLoading: true, isError: false });

    renderWithProviders(
      <StagedWidgetsContext.Provider value={new Set(["w_1"])}>
        <CustomWidget widget={relatedWidget()} status="ready" size="XL" />
      </StagedWidgetsContext.Provider>
    );

    expect(screen.getByText("Artist 1")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard Artist 1" })).not.toBeInTheDocument();
  });
});

describe("a built-in widget drawn from its recipe", () => {
  it("draws the factory preset under the board's title and asks for the built-in data", () => {
    showBuiltin(false);

    expect(builtinQuery).toHaveBeenCalledWith("artistsNext");
    expect(screen.getByRole("heading", { level: 3, name: "Artists you might want next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discard Artist 0" })).toBeInTheDocument();
  });

  it("draws no discard control in the gallery's preview", () => {
    showBuiltin(true);

    expect(screen.getByText("Artist 0")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard Artist 0" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard all shown" })).not.toBeInTheDocument();
  });

  it("says the board could not load when no preset carries the built-in", () => {
    presetsQuery.mockReturnValue({ data: [], isLoading: false });
    builtinQuery.mockReturnValue({ data: undefined, isLoading: false, isError: true });

    renderWithProviders(
      <BuiltinWidget builtin="artistsNext" title="Artists you might want next" preview={false} size="XL" info="" />
    );

    expect(screen.getByRole("heading", { level: 3, name: "Artists you might want next" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard all shown" })).not.toBeInTheDocument();
  });
});
