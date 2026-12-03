import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import enLibrary from "@modules/i18n/messages/en/library.json";
import { createMockLibraryItem } from "@test/mocks/feature-hooks.mock";

import { MasterTableRow } from "../components/MasterTableRow";
import type { LibraryItem } from "../types";

function renderRow(item: LibraryItem, overrides: Partial<Parameters<typeof MasterTableRow>[0]> = {}) {
  return render(
    <table>
      <tbody>
        <MasterTableRow
          item={item}
          selected={false}
          focused={false}
          imported={item.imported}
          syncEnabled={item.syncEnabled}
          syncAvailable={item.type === "playlist"}
          locked={false}
          onClick={vi.fn()}
          onToggleSelect={vi.fn()}
          onToggleSync={vi.fn()}
          {...overrides}
        />
      </tbody>
    </table>
  );
}

describe("MasterTableRow sync column", () => {
  it("renders the interactive sync chip for a playlist", () => {
    const item = createMockLibraryItem({ id: "p", type: "playlist", imported: true, syncEnabled: true });
    renderRow(item);

    const chip = screen.getByRole("button", { pressed: true });
    expect(chip).toBeInTheDocument();
    expect(within(chip).getByText(enLibrary.librarySource.row.enabled)).toBeInTheDocument();
  });

  it("renders a non-interactive dash for an album with its accessible label", () => {
    const item = createMockLibraryItem({ id: "a", type: "album", imported: true });
    renderRow(item, { syncAvailable: false });

    expect(screen.queryByRole("button", { pressed: false })).not.toBeInTheDocument();
    const dash = screen.getByLabelText(enLibrary.librarySource.row.syncUnavailable);
    expect(dash).toHaveTextContent("-");
  });

  it("renders a non-interactive dash for liked songs", () => {
    const item = createMockLibraryItem({ id: "l", type: "liked", imported: true });
    renderRow(item, { syncAvailable: false });

    expect(screen.getByLabelText(enLibrary.librarySource.row.syncUnavailable)).toBeInTheDocument();
  });
});

describe("MasterTableRow for a playlist the source withholds", () => {
  it("says the playlist is not shared and offers neither the checkbox nor the sync chip", async () => {
    const onToggleSelect = vi.fn();
    const onClick = vi.fn();
    const item = createMockLibraryItem({ id: "w", name: "Theirs", contentsWithheld: true });
    renderRow(item, { locked: true, syncAvailable: false, onToggleSelect, onClick });

    expect(screen.getByText(enLibrary.librarySource.row.withheld)).toBeInTheDocument();
    expect(screen.queryByText(enLibrary.librarySource.row.disabled)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(enLibrary.librarySource.row.select)).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    const cells = screen.getAllByRole("cell");
    await userEvent.click(cells[0]);

    expect(onToggleSelect).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("keeps the checkbox of a row that is not withheld", async () => {
    const onToggleSelect = vi.fn();
    renderRow(createMockLibraryItem({ id: "p" }), { onToggleSelect, syncAvailable: false });

    await userEvent.click(screen.getByLabelText(enLibrary.librarySource.row.select));

    expect(onToggleSelect).toHaveBeenCalledTimes(1);
    expect(screen.getByText(enLibrary.librarySource.row.disabled)).toBeInTheDocument();
  });
});
