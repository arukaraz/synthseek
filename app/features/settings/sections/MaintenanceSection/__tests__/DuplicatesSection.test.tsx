import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

vi.mock("@hooks/api/queries/useLibraryScanStatus", () => ({
  useLibraryScanStatus: () => ({ data: { reclaimRunning: false } }),
}));

vi.mock("../MaintenancePage", () => ({
  MaintenancePage: ({ children }: { children: ReactNode }) => <div data-testid="tracks-card">{children}</div>,
}));

vi.mock("../DuplicatesContent", () => ({
  DuplicatesContent: () => <section data-testid="duplicates-list" />,
}));

vi.mock("../DuplicateResolutionRow", () => ({
  DuplicateResolutionRow: () => <section data-testid="duplicates-setting" />,
}));

vi.mock("../ArtistPairsCard", () => ({
  ArtistPairsCard: () => <section data-testid="artist-pairs" />,
}));

import { DuplicatesSection } from "../DuplicatesSection";

afterEach(() => {
  cleanup();
});

describe("DuplicatesSection", () => {
  it("puts the setting that decides what is recycled above the list, where a long list cannot push it away", () => {
    render(<DuplicatesSection />);

    const setting = screen.getByTestId("duplicates-setting");
    const list = screen.getByTestId("duplicates-list");
    expect(setting.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("asks about the artists that may be one in a card of their own, below the card of the duplicate songs", () => {
    render(<DuplicatesSection />);

    const tracksCard = screen.getByTestId("tracks-card");
    const artists = screen.getByTestId("artist-pairs");
    expect(tracksCard).not.toContainElement(artists);
    expect(tracksCard.compareDocumentPosition(artists) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
