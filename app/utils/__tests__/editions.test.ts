import { describe, expect, it } from "vitest";

import { sameNameEditionIds } from "../editions";

describe("sameNameEditionIds", () => {
  it("marks every edition of an album that shares its name and artist", () => {
    const editions = [
      { id: "a", name: "A Girl Like Me", artist: "Rihanna" },
      { id: "b", name: "A Girl Like Me", artist: "Rihanna" },
      { id: "c", name: "Music of the Sun", artist: "Rihanna" },
    ];

    expect([...sameNameEditionIds(editions)].sort()).toEqual(["a", "b"]);
  });

  it("ignores case and surrounding spaces in the name and the artist", () => {
    const editions = [
      { id: "a", name: "Discovery", artist: "Daft Punk" },
      { id: "b", name: " discovery ", artist: "daft punk" },
    ];

    expect(sameNameEditionIds(editions).size).toBe(2);
  });

  it("does not pair two artists who named an album alike", () => {
    const editions = [
      { id: "a", name: "Greatest Hits", artist: "Queen" },
      { id: "b", name: "Greatest Hits", artist: "ABBA" },
    ];

    expect(sameNameEditionIds(editions).size).toBe(0);
  });

  it("does not take one album listed twice for two editions", () => {
    const editions = [
      { id: "a", name: "After Hours", artist: "The Weeknd" },
      { id: "a", name: "After Hours", artist: "The Weeknd" },
    ];

    expect(sameNameEditionIds(editions).size).toBe(0);
  });
});
