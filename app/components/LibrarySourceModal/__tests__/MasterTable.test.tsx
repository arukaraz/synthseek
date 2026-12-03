import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import enLibrary from "@modules/i18n/messages/en/library.json";
import { createMockLibraryItem } from "@test/mocks/feature-hooks.mock";

import { MasterTable } from "../components/MasterTable";
import { useLibraryDraftState } from "../hooks/useLibraryDraftState";
import type { LibraryItem } from "../types";

function Harness({ items }: { items: LibraryItem[] }) {
  const draft = useLibraryDraftState();
  return (
    <>
      <MasterTable items={items} isLoading={false} draft={draft} selectionBar={null} />
      <output>{[...draft.state.selectedIds].join(",")}</output>
    </>
  );
}

function rowOf(name: string): HTMLElement {
  const row = screen.getByText(name).closest("tr");
  if (row === null) throw new Error(`No row lists ${name}`);
  return row;
}

describe("the import table over a list that mixes what the source shares and withholds", () => {
  const mine = createMockLibraryItem({ id: "mine", name: "Mine" });
  const theirs = createMockLibraryItem({ id: "theirs", name: "Theirs", contentsWithheld: true });
  const kept = createMockLibraryItem({
    id: "kept",
    name: "Kept",
    contentsWithheld: true,
    imported: true,
    syncEnabled: true,
  });

  it("locks only the withheld row that was never imported", () => {
    render(<Harness items={[mine, theirs, kept]} />);

    expect(within(rowOf("Mine")).getByLabelText(enLibrary.librarySource.row.select)).toBeInTheDocument();
    expect(within(rowOf("Kept")).getByLabelText(enLibrary.librarySource.row.select)).toBeInTheDocument();
    expect(within(rowOf("Theirs")).queryByLabelText(enLibrary.librarySource.row.select)).not.toBeInTheDocument();
    expect(within(rowOf("Theirs")).getByText(enLibrary.librarySource.row.withheld)).toBeInTheDocument();
    expect(within(rowOf("Theirs")).queryByRole("button")).not.toBeInTheDocument();
  });

  it("keeps the sync chip of a withheld playlist that is already imported, so it can be turned off", () => {
    render(<Harness items={[kept]} />);

    expect(within(rowOf("Kept")).getByRole("button", { pressed: true })).toBeInTheDocument();
  });

  it("selects nothing when the locked row's first cell is clicked, and selects a shared row", async () => {
    const user = userEvent.setup();
    render(<Harness items={[mine, theirs]} />);

    await user.click(within(rowOf("Theirs")).getAllByRole("cell")[0]);
    expect(screen.getByRole("status")).toHaveTextContent("");

    await user.click(within(rowOf("Mine")).getByLabelText(enLibrary.librarySource.row.select));
    expect(screen.getByRole("status")).toHaveTextContent("mine");
  });
});
