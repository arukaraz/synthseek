import { describe, expect, it } from "vitest";

import { alphabetIndexSlots, slotIndexAt } from "../helpers";

const ENTRIES = [
  { letter: "A", offset: 0 },
  { letter: "D", offset: 7 },
];

const LETTERS = [..."#ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

function targetOf(letter: string, descending: boolean) {
  return alphabetIndexSlots(ENTRIES, LETTERS, descending).find((slot) => slot.letter === letter)?.target ?? null;
}

describe("alphabetIndexSlots", () => {
  it("offers every letter it is given, sending a missing one to the next letter that has entries", () => {
    const slots = alphabetIndexSlots(ENTRIES, LETTERS, false);

    expect(slots.map((slot) => slot.letter).join("")).toBe("#ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    expect(targetOf("A", false)).toEqual({ letter: "A", offset: 0 });
    expect(targetOf("B", false)).toEqual({ letter: "D", offset: 7 });
    expect(targetOf("#", false)).toEqual({ letter: "A", offset: 0 });
    expect(targetOf("E", false)).toBeNull();
  });

  it("reverses the strip when descending, so a missing letter targets the next entry in that order", () => {
    const slots = alphabetIndexSlots(ENTRIES, LETTERS, true);

    expect(slots[0].letter).toBe("Z");
    expect(slots.at(-1)?.letter).toBe("#");
    expect(targetOf("C", true)).toEqual({ letter: "A", offset: 0 });
    expect(targetOf("Z", true)).toEqual({ letter: "D", offset: 7 });
    expect(targetOf("#", true)).toBeNull();
  });
});

describe("slotIndexAt", () => {
  const rect = new DOMRect(0, 100, 20, 270);

  it("maps a point to the slot it falls in", () => {
    expect(slotIndexAt(10, 100, rect, 27, 1)).toBe(0);
    expect(slotIndexAt(10, 109, rect, 27, 1)).toBe(0);
    expect(slotIndexAt(10, 110, rect, 27, 1)).toBe(1);
    expect(slotIndexAt(10, 235, rect, 27, 1)).toBe(13);
  });

  it("ignores the horizontal position on a strip of one column", () => {
    expect(slotIndexAt(-50, 110, rect, 27, 1)).toBe(1);
    expect(slotIndexAt(90, 110, rect, 27, 1)).toBe(1);
  });

  it("clamps a point above or below the strip to its first or last slot", () => {
    expect(slotIndexAt(10, 40, rect, 27, 1)).toBe(0);
    expect(slotIndexAt(10, 370, rect, 27, 1)).toBe(26);
    expect(slotIndexAt(10, 900, rect, 27, 1)).toBe(26);
  });

  it("stays finite on a strip that has not been laid out", () => {
    expect(slotIndexAt(0, 100, new DOMRect(0, 100, 0, 0), 27, 1)).toBe(0);
    expect(slotIndexAt(0, 101, new DOMRect(0, 100, 0, 0), 27, 1)).toBe(26);
  });

  describe("on a strip of two columns", () => {
    const grid = new DOMRect(0, 100, 48, 14 * 24);

    it("reads the row from the height and the column from the width", () => {
      expect(slotIndexAt(12, 112, grid, 27, 2)).toBe(0);
      expect(slotIndexAt(36, 112, grid, 27, 2)).toBe(1);
      expect(slotIndexAt(12, 232, grid, 27, 2)).toBe(10);
      expect(slotIndexAt(36, 232, grid, 27, 2)).toBe(11);
    });

    it("sends the empty cell after an odd count to the last slot", () => {
      expect(slotIndexAt(36, 430, grid, 27, 2)).toBe(26);
    });

    it("clamps a point beside the strip to its nearest column", () => {
      expect(slotIndexAt(-30, 232, grid, 27, 2)).toBe(10);
      expect(slotIndexAt(90, 232, grid, 27, 2)).toBe(11);
    });
  });
});
