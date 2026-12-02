import type { MusicGenre } from "@api/__generated__/types";

export interface GenreView {
  genreId: string;
  hideOwned: boolean;
  allSongs: boolean;
}

export interface GenreHeaderProps {
  genre: MusicGenre | null;
}

export interface GenreFailureProps {
  error: unknown;
  onRetry: () => void;
}
