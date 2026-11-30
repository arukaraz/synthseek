import type { Show } from "@hooks/api/queries/concerts/types";

export interface ArtistShowListProps {
  shows: readonly Show[];
  hasCity: boolean;
  sourceName: string;
}

export interface ArtistTourChipProps {
  catalogArtistId: string;
}
