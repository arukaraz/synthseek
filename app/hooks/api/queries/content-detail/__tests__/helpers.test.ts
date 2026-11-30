import { describe, expect, it } from "vitest";

import {
  DISCOGRAPHY_PENDING_MAX_FETCHES,
  DISCOGRAPHY_PENDING_REFETCH_MS,
  PURCHASE_LINKS_PENDING_REFETCH_MS,
} from "../constants";
import { discographyRefetchInterval, purchaseLinksRefetchInterval } from "../helpers";

describe("purchaseLinksRefetchInterval", () => {
  it("asks again while the server is still looking the stores up", () => {
    expect(purchaseLinksRefetchInterval(true)).toBe(PURCHASE_LINKS_PENDING_REFETCH_MS);
  });

  it("stops asking once the links are settled, and before anything has arrived", () => {
    expect(purchaseLinksRefetchInterval(false)).toBe(false);
    expect(purchaseLinksRefetchInterval(undefined)).toBe(false);
  });
});

describe("discographyRefetchInterval", () => {
  it("asks again while the server is still sorting the releases into their types", () => {
    expect(discographyRefetchInterval(true, 1)).toBe(DISCOGRAPHY_PENDING_REFETCH_MS);
  });

  it("stops asking once the types are settled", () => {
    expect(discographyRefetchInterval(false, 1)).toBe(false);
  });

  it("stops asking before anything has arrived", () => {
    expect(discographyRefetchInterval(undefined, 0)).toBe(false);
  });

  it("gives up after a bounded number of fetches even if the lookup never finishes", () => {
    expect(discographyRefetchInterval(true, DISCOGRAPHY_PENDING_MAX_FETCHES)).toBe(false);
  });
});
