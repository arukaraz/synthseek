import { useMemo } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { DownloadSourceKey } from "@api/__generated__/types";
import type { RequestPreset } from "@features/search/components/ConfigRequestModal/types";
import { createDownloadSourcesAvailability } from "@test/factories";
import { renderWithProviders, screen } from "@test/test-utils";

import { RequestPresetCard } from "../RequestPresetCard";

const sources: { enabled: DownloadSourceKey[] } = { enabled: ["slskd", "ytdlp"] };

vi.mock("@hooks/api", () => ({
  useDownloadSourcesAvailability: () => {
    const availability = useMemo(() => createDownloadSourcesAvailability(sources.enabled), []);
    return { data: availability };
  },
}));

const SEED: RequestPreset = {
  bitrate: { value: 320, matching: "flexible" },
  format: { value: "mp3", matching: "flexible" },
  minUploadSpeed: 0,
  requireFreeSlot: false,
};

const onSave = vi.fn();

function renderCard(own: RequestPreset | null) {
  return renderWithProviders(
    <RequestPresetCard
      title="Your request preset"
      description="What the left half uses"
      anchor="requestPreset"
      own={own}
      seed={SEED}
      followLabel="Follow the server"
      customLabel="My own"
      followSummary="Your requests follow the server preset."
      onSave={onSave}
    />
  );
}

beforeEach(() => {
  sources.enabled = ["slskd", "ytdlp"];
  onSave.mockReset();
  onSave.mockResolvedValue(null);
});

describe("RequestPresetCard", () => {
  it("shows what a user without a preset follows, and nothing to save", () => {
    renderCard(null);

    expect(screen.getByRole("radio", { name: "Follow the server" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("Your requests follow the server preset.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
  });

  it("saves a preset of their own, starting from the seed", async () => {
    const { user } = renderCard(null);

    await user.click(screen.getByRole("radio", { name: "My own" }));
    expect(screen.getByText("Same as what it would follow")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Quality/ }));
    await user.click(screen.getByRole("radio", { name: "FLAC" }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(onSave).toHaveBeenCalledWith({ ...SEED, format: { value: "flac", matching: "flexible" } });
  });

  it("edits the preset with the same recipe rows as a request, counting what differs from the followed preset", async () => {
    const { user } = renderCard(null);

    await user.click(screen.getByRole("radio", { name: "My own" }));
    for (const row of ["Source", "Quality", "Peers"]) {
      expect(screen.getByRole("button", { name: new RegExp(`^${row}`) })).toBeInTheDocument();
    }
    await user.click(screen.getByRole("button", { name: /^Quality/ }));
    await user.click(screen.getByRole("radio", { name: "FLAC" }));

    expect(screen.getByText("1 change from what it would follow")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back to the followed value" }));
    expect(screen.getByText("Same as what it would follow")).toBeInTheDocument();
  });

  it("refuses to save a preset that downloads nothing until it allows other formats", async () => {
    sources.enabled = ["ytdlp"];
    const { user } = renderCard({ ...SEED, format: { value: "flac", matching: "strict" }, minUploadSpeed: 50 });

    await user.click(screen.getByRole("button", { name: /^Quality/ }));
    await user.click(screen.getByRole("radio", { name: "Standard" }));
    await user.click(screen.getByRole("radio", { name: "FLAC" }));
    await user.click(screen.getByRole("button", { name: /^Matching/ }));
    await user.click(screen.getAllByRole("radio", { name: "Strict" })[0]);

    expect(screen.getByText("YouTube doesn't have FLAC files")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Allow other formats" }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ format: { value: "flac", matching: "flexible" } }));
  });

  it("saves a preset that fails only for single songs, and says so", async () => {
    sources.enabled = ["ytdlp", "usenet"];
    const { user } = renderCard(null);

    await user.click(screen.getByRole("radio", { name: "My own" }));
    await user.click(screen.getByRole("button", { name: /^Quality/ }));
    await user.click(screen.getByRole("radio", { name: "Lossless" }));

    expect(screen.getByText("Single songs won't download")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeEnabled();
  });

  it("lets the user go back to following even when what they follow downloads nothing", async () => {
    sources.enabled = ["ytdlp"];
    const { user } = renderCard({ ...SEED, minUploadSpeed: 50 });

    await user.click(screen.getByRole("radio", { name: "Follow the server" }));

    expect(screen.getByRole("button", { name: "Save changes" })).toBeEnabled();
  });

  it("clears the preset when the user goes back to following", async () => {
    const { user } = renderCard({ ...SEED, minUploadSpeed: 50 });

    expect(screen.getByRole("radio", { name: "My own" })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("radio", { name: "Follow the server" }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(onSave).toHaveBeenCalledWith(null);
  });
});
