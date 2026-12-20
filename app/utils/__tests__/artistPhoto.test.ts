import { describe, expect, it } from "vitest";

import { shownArtistPhoto } from "../artistPhoto";

describe("shownArtistPhoto", () => {
  it("shows nothing while the photo is still being looked up, not even the fallback", () => {
    expect(shownArtistPhoto({ image: null, isLoading: true }, "cover.jpg")).toBeNull();
  });

  it("shows the photo once it is found", () => {
    expect(shownArtistPhoto({ image: "photo.jpg", isLoading: false }, "cover.jpg")).toBe("photo.jpg");
  });

  it("falls back to the cover when the artist has no photo", () => {
    expect(shownArtistPhoto({ image: null, isLoading: false }, "cover.jpg")).toBe("cover.jpg");
    expect(shownArtistPhoto({ image: undefined, isLoading: false }, null)).toBeNull();
  });
});
