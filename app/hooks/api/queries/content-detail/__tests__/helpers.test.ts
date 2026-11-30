import { describe, expect, it } from "vitest";

import { refetchOnMountWhilePending } from "../helpers";

describe("refetchOnMountWhilePending", () => {
  it("asks again on opening when the answer kept from last time was still being gathered", () => {
    expect(refetchOnMountWhilePending(true)).toBe("always");
  });

  it("keeps a settled answer as it is, and asks for nothing extra before anything has arrived", () => {
    expect(refetchOnMountWhilePending(false)).toBe(false);
    expect(refetchOnMountWhilePending(undefined)).toBe(false);
  });
});
