import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("../DiskLowSpaceNotice", () => ({
  DiskLowSpaceNotice: () => <div data-testid="low-space-notice" />,
}));

vi.mock("../DiskUseCard", () => ({
  DiskUseCard: () => <div data-testid="disk-use-card" />,
}));

vi.mock("../RecycleBinCard", () => ({
  RecycleBinCard: () => <div data-testid="recycle-bin-card" />,
}));

vi.mock("../CoversCard", () => ({
  CoversCard: () => <div data-testid="covers-card" />,
}));

vi.mock("../CatalogCard", () => ({
  CatalogCard: () => <div data-testid="catalog-card" />,
}));

vi.mock("../TemporaryFilesCard", () => ({
  TemporaryFilesCard: () => <div data-testid="temporary-files-card" />,
}));

vi.mock("../DatabaseCard", () => ({
  DatabaseCard: () => <div data-testid="database-card" />,
}));

import { DiskSection } from "../DiskSection";

describe("DiskSection", () => {
  it("titles the page Disk and says what it holds", () => {
    render(<DiskSection />);

    expect(screen.getByRole("heading", { name: "Disk" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "What Synthseek keeps on disk besides your library: how much room each part takes, and what cleans it."
      )
    ).toBeInTheDocument();
  });

  it("composes the notice, disk use, the recycle bin, covers, catalog data, temporary files, then the database", () => {
    render(<DiskSection />);

    const ids = [
      "low-space-notice",
      "disk-use-card",
      "recycle-bin-card",
      "covers-card",
      "catalog-card",
      "temporary-files-card",
      "database-card",
    ];
    const nodes = ids.map((id) => screen.getByTestId(id));
    nodes.slice(1).forEach((node, index) => {
      expect(nodes[index].compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
  });
});
