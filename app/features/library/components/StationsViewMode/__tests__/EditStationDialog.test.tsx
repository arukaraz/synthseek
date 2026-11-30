import { beforeEach, describe, expect, it, vi } from "vitest";

import type { UpdateStationResult } from "@hooks/api/queries/internet-radio/types";
import enLibrary from "@modules/i18n/messages/en/library.json";
import { createRadioStation } from "@test/factories";
import { renderWithProviders, screen } from "@test/test-utils";

const updateMutate = vi.hoisted(() => vi.fn());
const updateResult = vi.hoisted(() => ({ current: undefined as UpdateStationResult | undefined }));

vi.mock("@hooks/api/mutations/internet-radio/useUpdateStation", () => ({
  useUpdateStation: () => ({
    isPending: false,
    mutate: (variables: unknown, options?: { onSuccess?: (result: unknown) => void }) => {
      updateMutate(variables);
      options?.onSuccess?.(updateResult.current);
    },
  }),
}));

import { EditStationDialog } from "../EditStationDialog";

const copy = enLibrary.stations;
const station = createRadioStation({
  id: "s1",
  name: "Old name",
  streamUrl: "https://a.example.com/live",
  fromDirectory: true,
});

beforeEach(() => {
  vi.clearAllMocks();
  updateResult.current = { kind: "updated" } as UpdateStationResult;
});

describe("EditStationDialog", () => {
  it("renders nothing while no station is being edited", () => {
    renderWithProviders(<EditStationDialog station={null} onClose={vi.fn()} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("starts with the name and address filled in and Save off", () => {
    renderWithProviders(<EditStationDialog station={station} onClose={vi.fn()} />);

    expect(screen.getByLabelText(copy.edit.name)).toHaveValue("Old name");
    expect(screen.getByLabelText(copy.edit.address)).toHaveValue("https://a.example.com/live");
    expect(screen.getByRole("button", { name: copy.edit.save })).toBeDisabled();
    expect(screen.queryByText(copy.edit.detach)).not.toBeInTheDocument();
  });

  it("sends only the name when only the name changed, then closes", async () => {
    const onClose = vi.fn();
    const { user } = renderWithProviders(<EditStationDialog station={station} onClose={onClose} />);

    const name = screen.getByLabelText(copy.edit.name);
    await user.clear(name);
    await user.type(name, "New name");
    await user.click(screen.getByRole("button", { name: copy.edit.save }));

    expect(updateMutate).toHaveBeenCalledWith({ id: "s1", name: "New name" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("warns that a new address detaches a directory station, and sends only the address", async () => {
    const { user } = renderWithProviders(<EditStationDialog station={station} onClose={vi.fn()} />);

    const address = screen.getByLabelText(copy.edit.address);
    await user.clear(address);
    await user.type(address, "https://b.example.com/live");

    expect(screen.getByText(copy.edit.detach)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.edit.save }));
    expect(updateMutate).toHaveBeenCalledWith({ id: "s1", streamUrl: "https://b.example.com/live" });
  });

  it("does not offer Save with an empty name", async () => {
    const { user } = renderWithProviders(<EditStationDialog station={station} onClose={vi.fn()} />);

    await user.clear(screen.getByLabelText(copy.edit.name));

    expect(screen.getByRole("button", { name: copy.edit.save })).toBeDisabled();
  });

  it("explains a refused address and stays open", async () => {
    updateResult.current = { kind: "refused", reason: "hls" } as UpdateStationResult;
    const onClose = vi.fn();
    const { user } = renderWithProviders(<EditStationDialog station={station} onClose={onClose} />);

    const address = screen.getByLabelText(copy.edit.address);
    await user.clear(address);
    await user.type(address, "https://b.example.com/live.m3u8");
    await user.click(screen.getByRole("button", { name: copy.edit.save }));

    expect(await screen.findByText(copy.refusal.hls.title)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
