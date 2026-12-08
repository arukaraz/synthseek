import { describe, expect, it } from "vitest";

import { renderWithProviders, screen } from "@test/test-utils";

import { statusDotTone, trackCountText } from "../helpers";
import { StatusDot } from "../StatusDot";
import { TrackCountBadge } from "../TrackCountBadge";

describe("TrackCountBadge", () => {
  it("shows how many tracks of the whole are here, beside the status dot", () => {
    const { container } = renderWithProviders(<TrackCountBadge status="partially_complete" have={7} total={10} />);

    expect(container.querySelector('[data-cy="track-count-badge"]')).toHaveTextContent("7/10");
    expect(container.querySelector("[data-status-dot]")).toHaveAttribute("data-status-dot", "complete");
  });

  it("shows only the tracks that are here when nobody knows how many the album has", () => {
    const { container } = renderWithProviders(<TrackCountBadge status="complete" have={1} total={0} />);

    expect(container.querySelector('[data-cy="track-count-badge"]')).toHaveTextContent(/^1$/);
  });
});

describe("trackCountText", () => {
  it.each([
    [7, 10, "7/10"],
    [0, 10, "0/10"],
    [10, 10, "10/10"],
    [1, 0, "1"],
    [0, 0, "0"],
  ])("writes %i of %i as %s", (have, total, text) => {
    expect(trackCountText(have, total)).toBe(text);
  });
});

describe("StatusDot", () => {
  it("names the status for a screen reader and for the pointer, in the status's own words", () => {
    renderWithProviders(<StatusDot status="complete" />);

    const dot = screen.getByRole("img");
    expect(dot).toHaveAttribute("aria-label");
    expect(dot).toHaveAttribute("title", dot.getAttribute("aria-label"));
  });

  it("carries the status's own icon, drawn only inside the mode", () => {
    const { container } = renderWithProviders(<StatusDot status="failed" />);

    const icon = container.querySelector("svg");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon?.getAttribute("class")).toContain("hidden");
    expect(icon?.getAttribute("class")).toContain("a11y-mode:block");
  });

  it("marks the dot with its tone so a forced-colours rule can tell the states apart", () => {
    const { container } = renderWithProviders(<StatusDot status="failed" />);

    expect(container.querySelector("[data-status-dot]")).toHaveAttribute("data-status-dot", "failed");
  });
});

describe("statusDotTone", () => {
  it.each([
    ["complete", "complete"],
    ["partially_complete", "complete"],
    ["failed", "failed"],
    ["cancelled", "failed"],
    ["downloading", "active"],
    ["queued", "active"],
    ["delegated", "idle"],
  ] as const)("reads %s as %s", (status, tone) => {
    expect(statusDotTone(status)).toBe(tone);
  });
});
