import { beforeEach, describe, expect, it, vi } from "vitest";

import type {
  AddressCheck,
  AddFromAddressResult,
  AddFromDirectoryResult,
  DirectorySearch,
} from "@hooks/api/queries/internet-radio/types";
import enLibrary from "@modules/i18n/messages/en/library.json";
import { renderWithProviders, screen, waitFor } from "@test/test-utils";

const search = vi.hoisted(() => ({ result: undefined as { data?: DirectorySearch; isError: boolean } | undefined }));
const searchInputs = vi.hoisted(() => vi.fn());
const checkResult = vi.hoisted(() => ({ current: undefined as AddressCheck | undefined }));
const checkMutate = vi.hoisted(() => vi.fn());
const addAddressResult = vi.hoisted(() => ({ current: undefined as AddFromAddressResult | undefined }));
const addAddressMutate = vi.hoisted(() => vi.fn());
const addDirectoryResult = vi.hoisted(() => ({ current: undefined as AddFromDirectoryResult | undefined }));
const addDirectoryMutate = vi.hoisted(() => vi.fn());

vi.mock("@hooks/api/queries/internet-radio/useDirectorySearch", () => ({
  useDirectorySearch: (input: unknown, enabled: boolean) => {
    searchInputs(input, enabled);
    return { data: enabled ? search.result?.data : undefined, isError: false, error: null };
  },
}));

vi.mock("@hooks/api/mutations/internet-radio/useCheckStationAddress", () => ({
  useCheckStationAddress: () => ({
    isPending: false,
    reset: vi.fn(),
    mutate: (variables: unknown, options?: { onSuccess?: (result: unknown) => void }) => {
      checkMutate(variables);
      options?.onSuccess?.(checkResult.current);
    },
  }),
}));

vi.mock("@hooks/api/mutations/internet-radio/useAddStationFromAddress", () => ({
  useAddStationFromAddress: () => ({
    isPending: false,
    mutate: (variables: unknown, options?: { onSuccess?: (result: unknown) => void }) => {
      addAddressMutate(variables);
      options?.onSuccess?.(addAddressResult.current);
    },
  }),
}));

vi.mock("@hooks/api/mutations/internet-radio/useAddStationFromDirectory", () => ({
  useAddStationFromDirectory: () => ({
    isPending: false,
    variables: undefined,
    mutate: (variables: unknown, options?: { onSuccess?: (result: unknown) => void }) => {
      addDirectoryMutate(variables);
      options?.onSuccess?.(addDirectoryResult.current);
    },
  }),
}));

import { AddStationDialog } from "../AddStationDialog";
import { DIRECTORY_DEBOUNCE_MS } from "../constants";

const copy = enLibrary.stations;

const jazz = {
  directoryId: "d1",
  name: "Smooth Jazz",
  country: "US",
  tags: ["jazz"],
  codec: "mp3",
  bitrateKbps: 128,
  homepageUrl: null,
  inList: false,
};

function renderDialog(onOpenChange = vi.fn()) {
  return { onOpenChange, ...renderWithProviders(<AddStationDialog open onOpenChange={onOpenChange} />) };
}

beforeEach(() => {
  vi.clearAllMocks();
  search.result = undefined;
  checkResult.current = undefined;
  addAddressResult.current = undefined;
  addDirectoryResult.current = undefined;
});

describe("AddStationDialog directory tab", () => {
  it("opens on the directory with the idle hint and the directory note, and searches nothing", () => {
    renderDialog();

    expect(screen.getByRole("heading", { name: copy.add.title })).toBeInTheDocument();
    expect(screen.getByText(copy.add.hint)).toBeInTheDocument();
    expect(screen.getByText(copy.add.directoryNote)).toBeInTheDocument();
    expect(searchInputs).toHaveBeenLastCalledWith({}, false);
  });

  it("keeps its description behind an info button beside the title, and opens focused on the title", () => {
    renderDialog();

    const dialog = screen.getByRole("dialog", { name: copy.add.title });
    expect(dialog).toHaveAccessibleDescription(copy.add.description);
    const heading = screen.getByRole("heading", { name: copy.add.title });
    expect(heading.parentElement).toContainElement(screen.getByRole("button", { name: "More information" }));
    expect(document.activeElement).toBe(heading.parentElement);
  });

  it("searches after a debounce, then lists the results with an Add button", async () => {
    search.result = { data: { kind: "results", results: [jazz] }, isError: false };
    const { user } = renderDialog();

    await user.type(screen.getByRole("textbox", { name: copy.add.queryLabel }), "jazz");

    await waitFor(() => expect(searchInputs).toHaveBeenLastCalledWith({ query: "jazz", country: undefined }, true));
    expect(await screen.findByText("Smooth Jazz")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add Smooth Jazz" })).toBeInTheDocument();
  });

  it("does not search for a single letter", async () => {
    const { user } = renderDialog();

    await user.type(screen.getByRole("textbox", { name: copy.add.queryLabel }), "j");
    await new Promise((resolve) => setTimeout(resolve, DIRECTORY_DEBOUNCE_MS + 150));

    expect(searchInputs).toHaveBeenLastCalledWith({}, false);
  });

  it("says no station matches", async () => {
    search.result = { data: { kind: "results", results: [] }, isError: false };
    const { user } = renderDialog();

    await user.type(screen.getByRole("textbox", { name: copy.add.queryLabel }), "zzzz");

    expect(await screen.findByText(copy.add.noResults)).toBeInTheDocument();
  });

  it("says the directory is not answering", async () => {
    search.result = { data: { kind: "directoryUnavailable" }, isError: false };
    const { user } = renderDialog();

    await user.type(screen.getByRole("textbox", { name: copy.add.queryLabel }), "jazz");

    expect(await screen.findByText(copy.add.directoryUnavailable)).toBeInTheDocument();
  });

  it("adds a station and then shows it as in the list", async () => {
    search.result = { data: { kind: "results", results: [jazz] }, isError: false };
    addDirectoryResult.current = { kind: "added" } as AddFromDirectoryResult;
    const { user } = renderDialog();
    await user.type(screen.getByRole("textbox", { name: copy.add.queryLabel }), "jazz");

    await user.click(await screen.findByRole("button", { name: "Add Smooth Jazz" }));

    expect(addDirectoryMutate).toHaveBeenCalledWith({ directoryId: "d1" });
    expect(await screen.findByText(copy.add.inList)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add Smooth Jazz" })).not.toBeInTheDocument();
  });

  it("shows a station already in the list without an Add button", async () => {
    search.result = { data: { kind: "results", results: [{ ...jazz, inList: true }] }, isError: false };
    const { user } = renderDialog();

    await user.type(screen.getByRole("textbox", { name: copy.add.queryLabel }), "jazz");

    expect(await screen.findByText(copy.add.inList)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add Smooth Jazz" })).not.toBeInTheDocument();
  });
});

describe("AddStationDialog paste tab", () => {
  async function openAddressTab(onOpenChange = vi.fn()) {
    const rendered = renderDialog(onOpenChange);
    await rendered.user.click(screen.getByRole("tab", { name: copy.add.tabs.address }));
    return rendered;
  }

  it("keeps the Check button off until an address is typed", async () => {
    const { user } = await openAddressTab();
    const check = screen.getByRole("button", { name: copy.add.address.check });
    expect(check).toBeDisabled();

    await user.type(screen.getByLabelText(copy.add.address.label), "https://radio.example.com/live");

    expect(check).toBeEnabled();
  });

  it("checks the address, shows the stream found with its format, and adds it under the chosen name", async () => {
    checkResult.current = {
      kind: "found",
      name: "Radio Example",
      codec: "mp3",
      bitrateKbps: 128,
      streamUrl: "https://radio.example.com/live",
    };
    addAddressResult.current = { kind: "added" } as AddFromAddressResult;
    const { user, onOpenChange } = await openAddressTab();

    await user.type(screen.getByLabelText(copy.add.address.label), "  https://radio.example.com/live ");
    await user.click(screen.getByRole("button", { name: copy.add.address.check }));

    expect(checkMutate).toHaveBeenCalledWith({ streamUrl: "https://radio.example.com/live" });
    expect(await screen.findByText(copy.add.address.found)).toBeInTheDocument();
    expect(screen.getByText("MP3 128 kbps")).toBeInTheDocument();
    const name = screen.getByLabelText(copy.add.address.nameLabel);
    expect(name).toHaveValue("Radio Example");

    await user.clear(name);
    await user.type(name, "My radio");
    await user.click(screen.getByRole("button", { name: copy.add.address.submit }));

    expect(addAddressMutate).toHaveBeenCalledWith({ streamUrl: "https://radio.example.com/live", name: "My radio" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("falls back to the host as the name when the stream names nothing", async () => {
    checkResult.current = {
      kind: "found",
      name: null,
      codec: null,
      bitrateKbps: null,
      streamUrl: "https://radio.example.com:8000/live",
    };
    const { user } = await openAddressTab();

    await user.type(screen.getByLabelText(copy.add.address.label), "https://radio.example.com:8000/live");
    await user.click(screen.getByRole("button", { name: copy.add.address.check }));

    expect(await screen.findByLabelText(copy.add.address.nameLabel)).toHaveValue("radio.example.com:8000");
  });

  it.each(Object.keys(copy.refusal) as (keyof typeof copy.refusal)[])(
    "explains a refused check: %s",
    async (reason) => {
      checkResult.current = { kind: "refused", reason };
      const { user } = await openAddressTab();

      await user.type(screen.getByLabelText(copy.add.address.label), "https://x.example.com");
      await user.click(screen.getByRole("button", { name: copy.add.address.check }));

      expect(await screen.findByText(copy.refusal[reason].title)).toBeInTheDocument();
      expect(screen.getByText(copy.refusal[reason].text)).toBeInTheDocument();
      expect(screen.queryByText(copy.add.address.found)).not.toBeInTheDocument();
    }
  );

  it("explains a refusal that arrives when adding, and keeps the dialog open", async () => {
    checkResult.current = {
      kind: "found",
      name: "Radio",
      codec: null,
      bitrateKbps: null,
      streamUrl: "https://radio.example.com/live",
    };
    addAddressResult.current = { kind: "refused", reason: "tooManyStations" } as AddFromAddressResult;
    const { user, onOpenChange } = await openAddressTab();
    await user.type(screen.getByLabelText(copy.add.address.label), "https://radio.example.com/live");
    await user.click(screen.getByRole("button", { name: copy.add.address.check }));

    await user.click(await screen.findByRole("button", { name: copy.add.address.submit }));

    expect(await screen.findByText(copy.refusal.tooManyStations.title)).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });

  it("forgets what it found when the address is edited", async () => {
    checkResult.current = {
      kind: "found",
      name: "Radio",
      codec: null,
      bitrateKbps: null,
      streamUrl: "https://radio.example.com/live",
    };
    const { user } = await openAddressTab();
    const field = screen.getByLabelText(copy.add.address.label);
    await user.type(field, "https://radio.example.com/live");
    await user.click(screen.getByRole("button", { name: copy.add.address.check }));
    expect(await screen.findByText(copy.add.address.found)).toBeInTheDocument();

    await user.type(field, "x");

    expect(screen.queryByText(copy.add.address.found)).not.toBeInTheDocument();
  });
});
