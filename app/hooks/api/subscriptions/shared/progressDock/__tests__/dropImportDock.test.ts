import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { dropImportDockJobId, putDropImportDockJob } from "../dropImportDock";
import type { DropImportDockBatch } from "../dropImportDock";
import {
  clearDockJobOpenRequest,
  dismissDockJob,
  forgetDockJobDismissal,
  getDockJob,
  hasDockJob,
  removeDockJob,
  requestDockJobOpen,
  resetDockStore,
  useDockJobOpenRequest,
} from "../store";

function batch(overrides: Partial<DropImportDockBatch> = {}): DropImportDockBatch {
  return {
    id: "b1",
    status: "processing",
    files: [
      { id: "f1", original_name: "01 One.mp3", status: "imported" },
      { id: "f2", original_name: "02 Two.mp3", status: "already_in_library" },
      { id: "f3", original_name: "03 Three.mp3", status: "pending_match" },
      { id: "f4", original_name: "04 Four.mp3", status: "awaiting_choice" },
      { id: "f5", original_name: "05 Five.mp3", status: "failed" },
      { id: "f6", original_name: "06 Six.mp3", status: "importing" },
      { id: "f7", original_name: "07 Seven.mp3", status: "received" },
      { id: "f8", original_name: "08 Eight.mp3", status: "discarded" },
    ],
    ...overrides,
  };
}

describe("drop-import dock job", () => {
  beforeEach(() => resetDockStore());

  it("mirrors each file's state, keeping a file already held and a file waiting on the user apart from done", () => {
    putDropImportDockJob(batch());

    const job = getDockJob(dropImportDockJobId("b1"));
    expect(job?.kind).toBe("drop-import");
    expect(job?.status).toBe("running");
    expect(job?.items.map((item) => item.state)).toEqual([
      "done",
      "skipped",
      "waiting",
      "waiting",
      "failed",
      "importing",
      "pending",
      "done",
    ]);
  });

  it("shows a file that waits for Add as ready and one being added as importing", () => {
    putDropImportDockJob(
      batch({
        status: "review",
        files: [
          { id: "f1", original_name: "01 One.mp3", status: "ready" },
          { id: "f2", original_name: "02 Two.mp3", status: "confirmed" },
          { id: "f3", original_name: "03 Three.mp3", status: "identified" },
        ],
      })
    );

    const job = getDockJob(dropImportDockJobId("b1"));
    expect(job?.items.map((item) => item.state)).toEqual(["ready", "importing", "pending"]);
  });

  it("stops spinning once the upload waits for the person to press Add", () => {
    putDropImportDockJob(batch({ status: "review" }));
    expect(getDockJob(dropImportDockJobId("b1"))?.status).toBe("partial");

    putDropImportDockJob(batch({ status: "queued" }));
    expect(getDockJob(dropImportDockJobId("b1"))?.status).toBe("running");
  });

  it("settles with the batch: partial while files wait, complete once none do", () => {
    putDropImportDockJob(batch({ status: "partial" }));
    expect(getDockJob(dropImportDockJobId("b1"))?.status).toBe("partial");

    putDropImportDockJob(batch({ status: "completed" }));
    expect(getDockJob(dropImportDockJobId("b1"))?.status).toBe("complete");
  });

  it("stays gone after a dismissal until the dismissal is forgotten", () => {
    const id = dropImportDockJobId("b1");
    putDropImportDockJob(batch());
    dismissDockJob(id);

    putDropImportDockJob(batch());
    expect(hasDockJob(id)).toBe(false);

    forgetDockJobDismissal(id);
    putDropImportDockJob(batch());
    expect(hasDockJob(id)).toBe(true);
  });

  it("can be taken off the dock without counting as a dismissal", () => {
    const id = dropImportDockJobId("b1");
    putDropImportDockJob(batch());
    removeDockJob(id);
    expect(hasDockJob(id)).toBe(false);

    putDropImportDockJob(batch());
    expect(hasDockJob(id)).toBe(true);
  });

  it("publishes a request to open a job until it is cleared", () => {
    const { result, rerender } = renderHook(() => useDockJobOpenRequest());
    expect(result.current).toBeNull();

    requestDockJobOpen("drop-import:b1");
    rerender();
    expect(result.current).toBe("drop-import:b1");

    clearDockJobOpenRequest();
    rerender();
    expect(result.current).toBeNull();
  });
});
