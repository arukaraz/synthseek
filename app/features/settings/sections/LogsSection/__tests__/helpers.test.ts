import { describe, it, expect } from "vitest";

import { entriesToText, filterEntries, formatLogLimit, isRefreshOption, logBytesToDrop } from "../helpers";
import type { LogEntry } from "../types";

const MIB = 1024 * 1024;

describe("formatLogLimit", () => {
  it("writes the limit in megabytes without a trailing fraction", () => {
    expect(formatLogLimit(50 * MIB)).toBe("50 MB");
    expect(formatLogLimit(1024 * MIB)).toBe("1024 MB");
  });
});

describe("logBytesToDrop", () => {
  it("is what a lowered limit trims, down to the share of the new limit the server keeps", () => {
    expect(logBytesToDrop(30, 50, 48 * MIB, 0.8)).toBe(24 * MIB);
  });

  it("counts the lines a lowered limit drops while the size is still under it, since the trim keeps only that share", () => {
    expect(logBytesToDrop(48, 50, 45 * MIB, 0.8)).toBe(45 * MIB - Math.floor(48 * MIB * 0.8));
  });

  it("is zero when the size fits the share a lowered limit keeps", () => {
    expect(logBytesToDrop(40, 50, 32 * MIB, 0.8)).toBe(0);
    expect(logBytesToDrop(40, 50, 10 * MIB, 0.8)).toBe(0);
  });

  it("is zero when the draft does not lower the saved limit", () => {
    expect(logBytesToDrop(60, 50, 48 * MIB, 0.8)).toBe(0);
    expect(logBytesToDrop(50, 50, 48 * MIB, 0.8)).toBe(0);
  });
});

function entry(overrides: Partial<LogEntry> = {}): LogEntry {
  return { raw: "[INFO] hello", level: "INFO", requestId: null, ...overrides };
}

describe("isRefreshOption", () => {
  it("accepts known refresh interval values", () => {
    expect(isRefreshOption("0")).toBe(true);
    expect(isRefreshOption("30")).toBe(true);
  });

  it("rejects unknown values", () => {
    expect(isRefreshOption("7")).toBe(false);
    expect(isRefreshOption("abc")).toBe(false);
  });
});

describe("filterEntries", () => {
  const entries = [
    entry({ raw: "[INFO] started", level: "INFO" }),
    entry({ raw: "[ERROR] boom", level: "ERROR" }),
    entry({ raw: "raw line with no level", level: null }),
  ];

  it("keeps entries whose level is active", () => {
    const result = filterEntries(entries, new Set(["INFO"]), "");
    expect(result.map((e) => e.raw)).toEqual(["[INFO] started", "raw line with no level"]);
  });

  it("always keeps null-level entries", () => {
    const result = filterEntries(entries, new Set<string>(), "");
    expect(result.map((e) => e.raw)).toEqual(["raw line with no level"]);
  });

  it("filters by a case-insensitive search needle", () => {
    const result = filterEntries(entries, new Set(["INFO", "ERROR"]), "BOOM");
    expect(result.map((e) => e.raw)).toEqual(["[ERROR] boom"]);
  });
});

describe("entriesToText", () => {
  it("joins raw lines with newlines", () => {
    expect(entriesToText([entry({ raw: "a" }), entry({ raw: "b" })])).toBe("a\nb");
  });
});
