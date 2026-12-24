import { useMemo } from "react";

import { useLibraryAlbums } from "@hooks/api/queries/library/useLibraryAlbums";
import { useLibraryArtists } from "@hooks/api/queries/library/useLibraryArtists";
import { useLibraryTracks } from "@hooks/api/queries/library/useLibraryTracks";
import { useSetGenres } from "@hooks/api/queries/widgets/useSetGenres";
import { useDebounce } from "@hooks/ui/useDebounce";
import { matchesTerms, searchTerms } from "@utils/search";

import { VETO_MENU_LIMIT, VETO_SEARCH_DEBOUNCE_MS } from "../components/NeverInclude/constants";
import { hasNever } from "../components/NeverInclude/helpers";
import type { NeverSearchProps } from "../components/NeverInclude/types";

export function useNeverOptions({ kind, never }: Pick<NeverSearchProps, "kind" | "never">, query: string) {
  const term = useDebounce(query.trim(), { delay: VETO_SEARCH_DEBOUNCE_MS });
  const input = { q: term };
  const active = term.length > 0;
  const artists = useLibraryArtists(input, active && kind === "artist");
  const tracks = useLibraryTracks(input, active && kind === "track");
  const albums = useLibraryAlbums(input, active && kind === "album");
  const genres = useSetGenres();

  return useMemo(() => {
    const found = () => {
      switch (kind) {
        case "artist":
          return (artists.items ?? []).map((entry) => ({ value: entry.artist, label: entry.artist, hint: undefined }));
        case "track":
          return (tracks.items ?? []).map((track) => ({ value: track.id, label: track.title, hint: track.artist }));
        case "album":
          return (albums.items ?? []).map((album) => ({ value: album.id, label: album.name, hint: album.artist }));
        case "genre": {
          const terms = searchTerms(query);
          return (genres.data ?? [])
            .filter((genre) => terms.length > 0 && matchesTerms(terms, [genre]))
            .map((genre) => ({ value: genre.toLowerCase(), label: genre, hint: undefined }));
        }
      }
    };
    return found()
      .filter((option) => !hasNever(never, { kind, value: option.value }))
      .slice(0, VETO_MENU_LIMIT);
  }, [kind, never, query, artists.items, tracks.items, albums.items, genres.data]);
}
