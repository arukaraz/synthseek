import { foldText } from "@utils/search";

import type { DiffToken, WordDiff } from "./types";

function diffSide(words: readonly string[], other: ReadonlySet<string>): DiffToken[] {
  return words.map((text) => {
    const folded = foldText(text);
    return { text, changed: folded.length > 0 && !other.has(folded) };
  });
}

function splitWords(value: string): string[] {
  return value.split(" ").filter((word) => word.length > 0);
}

export function wordDiff(requested: string, found: string): WordDiff {
  const requestedWords = splitWords(requested);
  const foundWords = splitWords(found);
  const requestedSet = new Set(requestedWords.map(foldText));
  const foundSet = new Set(foundWords.map(foldText));
  const requestedTokens = diffSide(requestedWords, foundSet);
  const foundTokens = diffSide(foundWords, requestedSet);

  return {
    requested: requestedTokens,
    found: foundTokens,
    differs: requestedTokens.some((token) => token.changed) || foundTokens.some((token) => token.changed),
  };
}
