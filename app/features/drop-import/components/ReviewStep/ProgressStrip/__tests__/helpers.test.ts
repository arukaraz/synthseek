import { describe, expect, it } from "vitest";

import { makeFile, makeMatch } from "../../../../__tests__/fixtures";
import type { DropImportFile } from "../../../../types";
import { buildReviewModel } from "../../helpers";
import { stripPercent, stripSegments } from "../helpers";

const ready = (id: string, rest: Partial<DropImportFile> = {}) =>
  makeFile({ id, status: "ready", match: makeMatch(), identified_by: "both", ...rest });

const waits = (id: string, rest: Partial<DropImportFile> = {}) => makeFile({ id, status: "pending_match", ...rest });

describe("progress strip", () => {
  const counts = buildReviewModel(
    [
      makeFile({ id: "1", status: "imported" }),
      ready("2"),
      ready("3", { status: "confirmed" }),
      waits("4"),
      makeFile({ id: "5", status: "received" }),
    ],
    true
  ).counts;

  it("draws one segment per standing that has files, ready and adding together", () => {
    expect(stripSegments(counts, "review").map((segment) => [segment.key, segment.count, segment.labelKey])).toEqual([
      ["added", 1, "dropImport.result.added"],
      ["ready", 2, "dropImport.result.ready"],
      ["needs", 1, "dropImport.strip.needs"],
      ["waiting", 1, "dropImport.row.waiting"],
    ]);
    expect(stripSegments(counts, "adding")[1]).toMatchObject({ key: "ready", labelKey: "dropImport.row.adding" });
  });

  it("measures progress by the files identified while reading and by the files added while adding", () => {
    expect(stripPercent(counts, "reading")).toBe(60);
    expect(stripPercent(counts, "review")).toBe(60);
    expect(stripPercent(counts, "adding")).toBe(20);
    expect(stripPercent(buildReviewModel([], true).counts, "reading")).toBe(0);
  });
});
