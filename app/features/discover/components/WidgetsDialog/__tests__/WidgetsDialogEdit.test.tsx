import { beforeEach, describe, expect, it, vi } from "vitest";

import { createWidget, createWidgetCatalog, createWidgetGrammar } from "@test/factories";
import { render, screen, userEvent } from "@test/test-utils";

import { WidgetsDialog } from "../WidgetsDialog";

const state = vi.hoisted(() => ({
  widgets: { data: undefined as object[] | undefined, isError: false },
  toastSuccess: vi.fn(),
}));

vi.mock("sonner", () => ({ toast: { success: state.toastSuccess } }));
vi.mock("@modules/providers/CountryProvider", () => ({ useCountry: () => ({ country: "MX" }) }));
vi.mock("@hooks/api/queries/widgets/useMyWidgets", () => ({ useMyWidgets: () => state.widgets }));
vi.mock("@hooks/api/queries/widgets/useWidgetCatalog", () => ({
  useWidgetCatalog: () => ({ data: createWidgetCatalog() }),
}));
vi.mock("@hooks/api/queries/widgets/useWidgetGrammar", () => ({
  useWidgetGrammar: () => ({ data: createWidgetGrammar() }),
}));
vi.mock("@hooks/api/queries/widgets/useWidgetPresets", () => ({ useWidgetPresets: () => ({ data: [] }) }));
vi.mock("@hooks/api/queries/widgets/useWidgetHousehold", () => ({ useWidgetHousehold: () => ({ data: [] }) }));
vi.mock("../../WidgetWorkshop/WidgetWorkshop", () => ({
  WidgetWorkshop: ({
    opening,
    onDirtyChange,
    onLeave,
    onSaved,
  }: {
    opening: { widgetId: string };
    onDirtyChange: (dirty: boolean) => void;
    onLeave: () => void;
    onSaved: (name: string) => void;
  }) => (
    <div>
      <p>workshop-{opening.widgetId}</p>
      <button type="button" onClick={() => onDirtyChange(true)}>
        change
      </button>
      <button type="button" onClick={onLeave}>
        leave
      </button>
      <button type="button" onClick={() => onSaved("On repeat")}>
        save
      </button>
    </div>
  ),
}));

vi.mock("@hooks/api/mutations/widgets/useImportWidgetPreview", () => ({
  useImportWidgetPreview: () => ({ mutate: vi.fn(), isPending: false }),
}));

const onClose = vi.fn();

function dialog() {
  return render(
    <WidgetsDialog opening={{ target: { kind: "custom", widgetId: "w_1" } }} board={null} onClose={onClose} />
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  state.widgets = { data: [createWidget()], isError: false };
});

describe("WidgetsDialog editing one widget", () => {
  it("shows only that widget's workshop, not the widget lists", () => {
    dialog();

    expect(screen.queryByRole("tablist")).toBeNull();
  });

  it("says the widget could not be loaded when it no longer exists", () => {
    state.widgets = { data: [], isError: false };
    dialog();

    expect(screen.getByText("The widget could not be loaded")).toBeInTheDocument();
  });

  it("opens the workshop on that widget and closes once it saves", async () => {
    dialog();
    expect(screen.getByText("workshop-w_1")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "save" }));

    expect(state.toastSuccess).toHaveBeenCalledWith("On repeat saved");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes at once when nothing changed", async () => {
    dialog();

    await userEvent.click(screen.getByRole("button", { name: "leave" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("asks before losing changes", async () => {
    dialog();
    await userEvent.click(screen.getByRole("button", { name: "change" }));
    await userEvent.click(screen.getByRole("button", { name: "leave" }));

    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Discard" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
