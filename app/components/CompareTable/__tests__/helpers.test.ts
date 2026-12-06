import { describe, expect, it } from "vitest";

import { wordDiff } from "../helpers";

describe("wordDiff", () => {
  it("marks only the words one side lacks, ignoring case and accents", () => {
    expect(wordDiff("Dime la Razón", "dime LA razon remix")).toEqual({
      requested: [
        { text: "Dime", changed: false },
        { text: "la", changed: false },
        { text: "Razón", changed: false },
      ],
      found: [
        { text: "dime", changed: false },
        { text: "LA", changed: false },
        { text: "razon", changed: false },
        { text: "remix", changed: true },
      ],
      differs: true,
    });
  });

  it("says the two agree when every word is shared", () => {
    expect(wordDiff("Alex Rivera", "alex  rivera").differs).toBe(false);
  });
});
