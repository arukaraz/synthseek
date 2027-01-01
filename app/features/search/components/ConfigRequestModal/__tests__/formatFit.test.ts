import { describe, expect, it } from "vitest";

import { createDownloadSourcesAvailability } from "@test/factories";

import { formatFitOf, offersLossless, presetFitOf } from "../formatFit";
import { selectionFromPreset } from "../helpers";
import type { DownloadSourceKey, RequestPreset } from "../types";

function preset(
  value: RequestPreset["format"]["value"],
  matching: RequestPreset["format"]["matching"],
  sourceChain?: DownloadSourceKey[]
): RequestPreset {
  return {
    bitrate: { value: 320, matching: "flexible" },
    format: { value, matching },
    minUploadSpeed: 0,
    requireFreeSlot: false,
    sourceChain,
  };
}

const ALONE = createDownloadSourcesAvailability(["ytdlp"]);
const WITH_PEERS = createDownloadSourcesAvailability(["ytdlp", "slskd"]);
const WITH_ALBUMS_ONLY = createDownloadSourcesAvailability(["ytdlp", "usenet"]);

describe("offersLossless", () => {
  it("turns on once one chosen source can deliver FLAC, whichever source that is", () => {
    const manual = (active: DownloadSourceKey[]) => ({ mode: "manual" as const, order: active, active });

    expect(offersLossless(manual(["ytdlp"]), ["ytdlp", "usenet"], WITH_ALBUMS_ONLY)).toBe(false);
    expect(offersLossless(manual(["ytdlp", "usenet"]), ["ytdlp", "usenet"], WITH_ALBUMS_ONLY)).toBe(true);
  });

  it("stays on while the sources are unknown or none is enabled, and off for Lidarr", () => {
    const auto = { mode: "auto" as const, order: [], active: [] };

    expect(offersLossless(auto, [], undefined)).toBe(true);
    expect(offersLossless(auto, [], createDownloadSourcesAvailability())).toBe(true);
    expect(offersLossless({ ...auto, mode: "lidarr" }, ["slskd"], WITH_PEERS)).toBe(false);
  });
});

describe("formatFitOf", () => {
  const fit = (request: RequestPreset, offered: DownloadSourceKey[], availability = ALONE) =>
    formatFitOf(selectionFromPreset(request, offered), offered, availability);

  it("says nothing would download when FLAC only is asked of sources without FLAC", () => {
    expect(fit(preset("flac", "strict"), ["ytdlp"])).toEqual({ kind: "blocked", sources: ["ytdlp"], format: "FLAC" });
  });

  it("says a source is skipped while another one can still deliver the format", () => {
    expect(fit(preset("flac", "strict"), ["ytdlp", "slskd"], WITH_PEERS)).toEqual({
      kind: "skipped",
      sources: ["ytdlp"],
      format: "FLAC",
    });
  });

  it("names the original format that arrives when other formats are allowed and no source has the one asked for", () => {
    expect(fit(preset("mp3", "flexible"), ["ytdlp"])).toEqual({
      kind: "native",
      sources: ["ytdlp"],
      format: "MP3",
      native: "M4A",
    });
  });

  it("stays quiet when the format is one the source has, or another source has it and others are allowed", () => {
    expect(fit(preset("m4a", "strict"), ["ytdlp"])).toBeNull();
    expect(fit(preset("flac", "flexible"), ["ytdlp", "slskd"], WITH_PEERS)).toBeNull();
  });
});

describe("presetFitOf", () => {
  it("blocks a preset none of its own sources can serve, even with another enabled source that could", () => {
    expect(presetFitOf(preset("flac", "strict", ["ytdlp"]), WITH_PEERS)).toEqual({
      kind: "blocked",
      sources: ["ytdlp"],
      format: "FLAC",
    });
  });

  it("falls back to every enabled source when none of the preset's own is enabled", () => {
    expect(presetFitOf(preset("flac", "strict", ["ytdlp"]), createDownloadSourcesAvailability(["slskd"]))).toBeNull();
    expect(presetFitOf(preset("flac", "strict", ["slskd"]), ALONE)?.kind).toBe("blocked");
  });

  it("warns about single songs when only an album source has the format", () => {
    expect(presetFitOf(preset("flac", "strict"), WITH_ALBUMS_ONLY)).toEqual({
      kind: "songs",
      sources: ["ytdlp"],
      format: "FLAC",
    });
  });

  it("raises nothing for a preset that allows other formats, without sources, or before they load", () => {
    expect(presetFitOf(preset("flac", "flexible"), ALONE)).toBeNull();
    expect(presetFitOf(preset("flac", "strict"), createDownloadSourcesAvailability())).toBeNull();
    expect(presetFitOf(preset("flac", "strict"), undefined)).toBeNull();
    expect(presetFitOf(null, ALONE)).toBeNull();
  });
});
