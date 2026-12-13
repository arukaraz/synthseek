import { renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { useHydrated } from "../useHydrated";

function Probe() {
  return <span>{useHydrated() ? "client" : "server"}</span>;
}

describe("useHydrated", () => {
  it("reads false while the page renders on the server", () => {
    expect(renderToString(<Probe />)).toContain("server");
  });

  it("reads true once the page runs in the browser", () => {
    const { result } = renderHook(() => useHydrated());

    expect(result.current).toBe(true);
  });
});
