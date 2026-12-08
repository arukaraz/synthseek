import { describe, expect, it } from "vitest";

import { formatBytes, formatTrackDuration } from "@utils/formatters";

import { makeFacts, makeFile, makeQuality } from "../../../../__tests__/fixtures";
import { twinCompareRows } from "../helpers";

describe("file facts", () => {
  it("compares two copies by quality, length and size, saying unknown where one is not known", () => {
    const first = makeFile({ duration_ms: 201_000, facts: makeFacts() });
    const second = makeFile({
      facts: makeFacts(
        {},
        { quality: makeQuality({ format: "flac", lossless: true, bitsPerSample: 16 }), sizeBytes: null }
      ),
    });

    expect(twinCompareRows(first, second, "unknown")).toEqual([
      { key: "quality", first: "MP3 320 kbps", second: "FLAC 16/44.1" },
      { key: "length", first: formatTrackDuration(201_000), second: "unknown" },
      { key: "size", first: formatBytes(8_000_000), second: "unknown" },
    ]);
    expect(twinCompareRows(makeFile(), makeFile(), "?")[0]).toEqual({ key: "quality", first: "?", second: "?" });
  });
});
