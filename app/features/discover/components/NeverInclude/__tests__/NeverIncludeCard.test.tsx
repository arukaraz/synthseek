import { beforeEach, describe, expect, it, vi } from "vitest";

import type { SetVeto } from "@hooks/api/queries/widgets/types";
import { fireEvent, render, screen, within } from "@test/test-utils";

import { NeverIncludeCard } from "../NeverIncludeCard";

const { veto, saveVeto } = vi.hoisted(() => ({
  veto: { data: { artists: ["Bjork"], tracks: ["t1"], noTaste: ["ambient"] } as SetVeto | undefined },
  saveVeto: vi.fn<(next: SetVeto) => void>(),
}));

vi.mock("@hooks/api/queries/widgets/useVeto", () => ({ useVeto: () => ({ data: veto.data }) }));
vi.mock("@hooks/api/mutations/widgets/useVetoActions", () => ({
  useSaveVeto: () => ({ mutate: saveVeto, isPending: false }),
}));
vi.mock("@hooks/api/queries/widgets/useSetGenres", () => ({ useSetGenres: () => ({ data: ["ambient", "rock"] }) }));

beforeEach(() => {
  vi.clearAllMocks();
  veto.data = { artists: ["Bjork"], tracks: ["t1"], noTaste: ["ambient"] };
});

describe("NeverIncludeCard", () => {
  it("offers only the genres that do not shape the taste, with no account wide list of artists or tracks", () => {
    render(<NeverIncludeCard />);

    expect(screen.getByRole("heading", { level: 2, name: "Plays that do not shape your taste" })).toBeInTheDocument();
    expect(screen.getByText("ambient")).toBeInTheDocument();
    expect(screen.queryByText("Bjork")).not.toBeInTheDocument();
    expect(screen.getAllByRole("combobox").map((input) => input.getAttribute("aria-label"))).toEqual(["Search genres"]);
  });

  it("saves the whole veto at once when a genre is added from the search, leaving out the ones already there", () => {
    render(<NeverIncludeCard />);
    const search = screen.getByRole("combobox", { name: "Search genres" });

    fireEvent.change(search, { target: { value: "o" } });
    const options = within(screen.getByRole("listbox", { name: "Search genres" })).getAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual(["rock"]);
    fireEvent.click(options[0]);

    expect(saveVeto).toHaveBeenCalledWith({ artists: ["Bjork"], tracks: ["t1"], noTaste: ["ambient", "rock"] });
  });

  it("saves the veto without an entry when its tag is removed", () => {
    render(<NeverIncludeCard />);

    fireEvent.click(screen.getByRole("button", { name: "Remove ambient" }));

    expect(saveVeto).toHaveBeenCalledWith({ artists: ["Bjork"], tracks: ["t1"], noTaste: [] });
  });
});
