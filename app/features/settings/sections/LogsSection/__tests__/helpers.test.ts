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
  it("is what a limit under the size trims: everything past the new limit less one of its segments", () => {
    expect(logBytesToDrop(30, 48 * MIB, 10 * MIB, 5)).toBe(24 * MIB);
  });

  it("counts the lines dropped while the size still fits the new limit, when one file is larger than a file of that limit", () => {
    expect(logBytesToDrop(48, 45 * MIB, 10 * MIB, 5)).toBe(45 * MIB - (48 * MIB - Math.floor((48 * MIB) / 5)));
  });

  it("is zero while the size fits the new limit and no file is larger than a file of that limit, since the server then trims nothing", () => {
    expect(logBytesToDrop(48, 45 * MIB, 9 * MIB, 5)).toBe(0);
    expect(logBytesToDrop(40, 10 * MIB, 8 * MIB, 5)).toBe(0);
  });

  it("is zero when a file is larger than a file of the new limit and every line still fits what the trim keeps", () => {
    expect(logBytesToDrop(40, 32 * MIB, 10 * MIB, 5)).toBe(0);
  });

  it("is zero when the limit is raised or kept", () => {
    expect(logBytesToDrop(60, 48 * MIB, 10 * MIB, 5)).toBe(0);
    expect(logBytesToDrop(50, 48 * MIB, 10 * MIB, 5)).toBe(0);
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
