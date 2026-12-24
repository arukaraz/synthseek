import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@components/ui/Tooltip";
import { PageSaveBar, SettingsSaveScope } from "@features/settings/components/SettingsSaveScope";
import type { BoardLayout, BoardTemplatePreview } from "@hooks/api/queries/board/types";
import type { WidgetDocument } from "@hooks/api/queries/widgets/types";
import enSettings from "@modules/i18n/messages/en/settings.json";
import { createWidget, createWidgetCatalog, createWidgetGrammar } from "@test/factories";
import { act, fireEvent, render, screen, waitFor, within } from "@test/test-utils";

import { BoardTab } from "../BoardTab";

const { board, myWidgets, saveMock, removeWidget, router, look, preview } = vi.hoisted(() => ({
  preview: vi.fn<(input: { json: string }, options: { onSuccess: (report: BoardTemplatePreview) => void }) => void>(),
  router: { push: vi.fn() },
  look: { data: { density: "comfortable", text: "default" } },
  board: { data: undefined as BoardLayout | undefined, isLoading: false },
  myWidgets: { data: new Array<WidgetDocument>(), isLoading: false, isError: false },
  saveMock: vi.fn<(layout: BoardLayout) => Promise<boolean>>(() => Promise.resolve(true)),
  removeWidget: vi.fn<(input: { id: string }, options: { onSuccess: () => void }) => void>(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/settings/customization/board",
  useRouter: () => router,
}));
vi.mock("@hooks/api/queries/board/useBoardLayout", () => ({ useBoardLayout: () => board }));
vi.mock("@hooks/api/queries/board/useBoardAppearance", () => ({
  useBoardAppearance: () => look,
}));
vi.mock("@hooks/api/queries/widgets/useMyWidgets", () => ({ useMyWidgets: () => myWidgets }));
vi.mock("@hooks/api/queries/widgets/useWidgetCatalog", () => ({
  useWidgetCatalog: () => ({ data: createWidgetCatalog() }),
}));
vi.mock("@hooks/api/queries/widgets/useWidgetGrammar", () => ({
  useWidgetGrammar: () => ({ data: createWidgetGrammar() }),
}));
vi.mock("@hooks/api/queries/widgets/useWidgetPresets", () => ({ useWidgetPresets: () => ({ data: [] }) }));
vi.mock("@hooks/api/queries/widgets/useWidgetHousehold", () => ({ useWidgetHousehold: () => ({ data: [] }) }));
vi.mock("@hooks/api/mutations/widgets/useSaveWidget", () => ({
  useSaveWidget: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@hooks/api/mutations/widgets/useRemoveWidget", () => ({
  useRemoveWidget: () => ({ mutate: removeWidget, isPending: false }),
}));
vi.mock("@hooks/api/mutations/widgets/useImportWidgetPreview", () => ({
  useImportWidgetPreview: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@hooks/api/mutations/board/useSaveBoardLayout", () => ({ useSaveBoardLayout: () => saveMock }));
vi.mock("@hooks/api/mutations/board/useSetBoardAppearance", () => ({
  useSetBoardAppearance: () => () => Promise.resolve(true),
}));
vi.mock("@hooks/api/mutations/board/useUndoBoardTemplate", () => ({
  useUndoBoardTemplate: () => ({ mutate: vi.fn() }),
}));
vi.mock("@hooks/api/mutations/board/usePreviewBoardTemplate", () => ({
  usePreviewBoardTemplate: () => ({ mutate: preview, isPending: false }),
}));
vi.mock("@hooks/api/mutations/board/useApplyBoardTemplate", () => ({
  useApplyBoardTemplate: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));
vi.mock("@hooks/api/mutations/board/useExportBoardTemplate", () => ({
  useExportBoardTemplate: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@modules/providers/CountryProvider", () => ({ useCountry: () => ({ country: "MX" }) }));
vi.mock("@hooks/ui/useElementWidth", () => ({ useElementWidth: () => [() => undefined, 1000] }));
vi.mock("@hooks/ui/useElementHeight", () => ({ useElementHeight: () => [() => undefined, 600] }));
vi.mock("@features/discover/components/CustomWidget/CustomWidget", () => ({ CustomWidget: () => <div /> }));
vi.mock("@features/discover/components/WidgetGallery/CustomWidgetPreview", () => ({
  CustomWidgetPreview: () => <div />,
}));
vi.mock("@features/discover/components/NeverInclude/NeverIncludeCard", () => ({
  NeverIncludeCard: () => <section />,
}));
vi.mock("@features/discover/components/WidgetWorkshop/WidgetWorkshop", () => ({
  WidgetWorkshop: ({ onSaved }: { onSaved: (name: string) => void }) => (
    <button type="button" onClick={() => onSaved("Fresh")}>
      finish
    </button>
  ),
}));
vi.mock("@features/discover/components/ExploreBoard/constants", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@features/discover/components/ExploreBoard/constants")>();
  const stub = () => <div />;
  return {
    ...actual,
    BOARD_WIDGETS: {
      ...actual.BOARD_WIDGETS,
      scrobbles: { ...actual.BOARD_WIDGETS.scrobbles, component: stub },
      requests: { ...actual.BOARD_WIDGETS.requests, component: stub },
    },
  };
});

const LAYOUT: BoardLayout = {
  schemaVersion: 5,
  items: [{ kind: "builtin", id: "a", widget: "scrobbles", size: "M" }],
  mobile: [{ kind: "builtin", id: "m", widget: "requests", size: "S" }],
};

const TEMPLATE: BoardTemplatePreview = {
  ok: true,
  name: "Crates",
  description: "",
  appearance: { density: "spacious", text: "small" },
  tiles: 1,
  mobileTiles: 1,
  widgets: 0,
  skippedItems: [],
  rejectedWidgets: [],
  needs: [],
  blocked: null,
  layout: { items: LAYOUT.items, mobile: LAYOUT.mobile },
  documents: [],
};

function renderTab() {
  render(
    <TooltipProvider>
      <SettingsSaveScope>
        <BoardTab />
        <PageSaveBar />
      </SettingsSaveScope>
    </TooltipProvider>
  );
}

function manage() {
  fireEvent.click(screen.getByRole("button", { name: "Manage widgets" }));
  return screen.getByRole("dialog", { name: "Widgets" });
}

function pageBar() {
  return screen.queryByRole("region", { name: enSettings.shell.saveBar.region });
}

function savePage() {
  const bar = screen.getByRole("region", { name: enSettings.shell.saveBar.region });
  fireEvent.click(within(bar).getByRole("button", { name: enSettings.shell.saveBar.save }));
}

function resizeCardTile() {
  const tile = screen.getByRole("group", { name: /^Recent Scrobbles/ });
  fireEvent.click(within(tile).getByRole("button", { name: /Large$/ }));
}

beforeEach(() => {
  vi.clearAllMocks();
  board.data = LAYOUT;
  myWidgets.data = [createWidget({ id: "w_1" })];
});

describe("Manage widgets in Settings", () => {
  it("opens the widgets dialog on My widgets and changes nothing by opening it", () => {
    renderTab();

    const dialog = manage();

    expect(within(dialog).getByRole("tab", { name: "My widgets" })).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(pageBar()).toBeNull();
    expect(saveMock).not.toHaveBeenCalled();
  });

  it("comes back to My widgets after creating a widget", () => {
    renderTab();
    const dialog = manage();

    fireEvent.click(within(dialog).getByRole("button", { name: /^Recipe/ }));
    fireEvent.click(screen.getByRole("button", { name: "finish" }));

    expect(screen.queryByRole("button", { name: "finish" })).toBeNull();
    expect(within(dialog).getByRole("tab", { name: "My widgets" })).toHaveAttribute("aria-selected", "true");
    expect(pageBar()).toBeNull();
  });

  it("adds to the page's draft, and one save keeps that and the unsaved change", async () => {
    renderTab();
    resizeCardTile();
    const dialog = manage();

    fireEvent.pointerDown(within(dialog).getByRole("button", { name: /^Add Most played/ }), {
      button: 0,
      pointerType: "mouse",
    });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Desktop" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(saveMock).not.toHaveBeenCalled();
    savePage();

    await waitFor(() => expect(saveMock).toHaveBeenCalledTimes(1));
    expect(saveMock.mock.calls[0]?.[0].items).toEqual([
      expect.objectContaining({ id: "a", size: "L" }),
      expect.objectContaining({ kind: "custom", widgetId: "w_1" }),
    ]);
  });

  it("offers no Add to board for a member's widget while a template is staged", () => {
    renderTab();
    fireEvent.click(screen.getByRole("tab", { name: "Templates" }));
    fireEvent.change(screen.getByLabelText("Board template JSON"), { target: { value: "{}" } });
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    act(() => preview.mock.calls.at(-1)?.[1].onSuccess(TEMPLATE));
    fireEvent.click(screen.getByRole("button", { name: "Apply template" }));

    const dialog = manage();

    expect(within(dialog).getByRole("button", { name: "Edit Most played" })).toBeInTheDocument();
    expect(within(dialog).queryByRole("button", { name: /^Add Most played/ })).toBeNull();
    expect(within(dialog).queryByText("On board")).toBeNull();
  });

  it("drops a deleted widget from the page's unsaved draft even when the dialog is cancelled", async () => {
    board.data = {
      ...LAYOUT,
      items: [...LAYOUT.items, { kind: "custom", id: "c1", widgetId: "w_1", size: "M" }],
    };
    removeWidget.mockImplementation((_input, options) => options.onSuccess());
    renderTab();
    resizeCardTile();
    const dialog = manage();

    fireEvent.click(within(dialog).getByRole("button", { name: "Delete Most played" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    const discard = screen.queryByRole("button", { name: "Discard" });
    if (discard) fireEvent.click(discard);
    savePage();

    await waitFor(() => expect(saveMock).toHaveBeenCalledTimes(1));
    expect(saveMock.mock.calls[0]?.[0].items).toEqual([expect.objectContaining({ id: "a", size: "L" })]);
  });
});
