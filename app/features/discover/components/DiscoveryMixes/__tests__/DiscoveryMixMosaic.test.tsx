import { describe, expect, it, vi } from "vitest";

import { render } from "@test/test-utils";

import { DiscoveryMixMosaic } from "../DiscoveryMixMosaic";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

describe("DiscoveryMixMosaic", () => {
  it("renders a single gradient fallback when there is no cover", () => {
    const { container } = render(<DiscoveryMixMosaic covers={[]} fallbackSeed="daily-jams" />);

    const tiles = container.querySelectorAll("div[style*='linear-gradient']");
    expect(tiles).toHaveLength(1);
    expect(container.querySelectorAll("img")).toHaveLength(0);
  });

  it("renders an image tile per cover and proxies the source", () => {
    const { container } = render(
      <DiscoveryMixMosaic covers={["https://cover/a.jpg", "https://cover/b.jpg"]} fallbackSeed="weekly-jams" />
    );

    const images = container.querySelectorAll("img");
    expect(images).toHaveLength(2);
    expect(images[0].getAttribute("src")).toBe("https://cover/a.jpg");
  });

  it.each([1, 2, 3])("fills the poster with %i covers and leaves no blank tile", (count) => {
    const covers = Array.from({ length: count }, (_, i) => `https://cover/${i}.jpg`);

    const { container } = render(<DiscoveryMixMosaic covers={covers} fallbackSeed="explore" />);

    expect(container.querySelectorAll("img")).toHaveLength(count);
    expect(container.querySelectorAll("div[style*='linear-gradient']")).toHaveLength(0);
    expect(container.firstElementChild?.children).toHaveLength(count);
  });

  it("lets the first of three covers span both rows so the grid has no hole", () => {
    const covers = ["https://cover/a.jpg", "https://cover/b.jpg", "https://cover/c.jpg"];

    const { container } = render(<DiscoveryMixMosaic covers={covers} fallbackSeed="explore" />);

    const [first, second] = [...(container.firstElementChild?.children ?? [])];
    expect(first?.className).toContain("row-span-2");
    expect(second?.className).not.toContain("row-span-2");
  });

  it("caps the mosaic at four image tiles even with more covers", () => {
    const covers = Array.from({ length: 6 }, (_, i) => `https://cover/${i}.jpg`);

    const { container } = render(<DiscoveryMixMosaic covers={covers} fallbackSeed="cf" />);

    expect(container.querySelectorAll("img")).toHaveLength(4);
  });
});
