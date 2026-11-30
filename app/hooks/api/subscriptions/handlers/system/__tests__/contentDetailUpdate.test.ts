import { beforeEach, describe, expect, it, vi } from "vitest";

import { SubscriptionEventType, type ContentDetailSection } from "@api/__generated__/types";

import { handleContentDetailUpdate } from "../contentDetailUpdate";

const albumLinks = vi.fn();
const artistLinks = vi.fn();
const discography = vi.fn();

const utils = {
  contentDetail: {
    albumPurchaseLinks: { invalidate: albumLinks },
    artistSupportLinks: { invalidate: artistLinks },
    artistDiscography: { invalidate: discography },
  },
};

function announce(section: ContentDetailSection) {
  handleContentDetailUpdate({ eventType: SubscriptionEventType.ContentDetailUpdate, userId: "u_me", section }, utils);
}

beforeEach(() => {
  albumLinks.mockReset();
  artistLinks.mockReset();
  discography.mockReset();
});

describe("handleContentDetailUpdate", () => {
  it("asks again for the buy links of the album the server names, and for nothing else", () => {
    announce({ kind: "albumPurchaseLinks", catalogAlbumId: "a1" });

    expect(albumLinks.mock.calls).toEqual([[{ catalogAlbumId: "a1" }]]);
    expect(artistLinks).not.toHaveBeenCalled();
    expect(discography).not.toHaveBeenCalled();
  });

  it("asks again for the support links of the artist, under the name the page asked with", () => {
    announce({ kind: "artistSupportLinks", catalogArtistId: "27", artistName: "Khruangbin" });

    expect(artistLinks.mock.calls).toEqual([[{ catalogArtistId: "27", artistName: "Khruangbin" }]]);
    expect(albumLinks).not.toHaveBeenCalled();
    expect(discography).not.toHaveBeenCalled();
  });

  it("asks again for the discography once its release types are sorted", () => {
    announce({ kind: "artistDiscography", catalogArtistId: "27", artistName: "Khruangbin" });

    expect(discography.mock.calls).toEqual([[{ catalogArtistId: "27", artistName: "Khruangbin" }]]);
    expect(albumLinks).not.toHaveBeenCalled();
    expect(artistLinks).not.toHaveBeenCalled();
  });
});
