import type { ReactNode } from "react";

import type { ContentCardItem } from "../../types";

export type DiscographyRecordType = "album" | "live" | "single" | "ep" | "compilation";

export type DiscographyFilter = "all" | "inLibrary" | "complete" | "partial" | "missing";

export type DiscographySort = "have" | "date" | "name" | "popularity";

export type DiscographyDirection = "asc" | "desc";

export interface DiscographyAlbum extends ContentCardItem {
  releaseDate: string | null;
  fans: number | null;
}

export interface DiscographyGroup {
  recordType: DiscographyRecordType;
  albums: DiscographyAlbum[];
}

export interface DiscographyView {
  filter: DiscographyFilter;
  sort: DiscographySort;
  direction: DiscographyDirection;
}

export interface DiscographyViewControls extends DiscographyView {
  setFilter: (filter: DiscographyFilter) => void;
  setSort: (sort: DiscographySort) => void;
  setDirection: (direction: DiscographyDirection) => void;
}

export interface DiscographySearchProps {
  open: boolean;
  query: string;
  onOpen: () => void;
  onQueryChange: (query: string) => void;
  onClose: () => void;
  children: ReactNode;
}

export interface DiscographyProps {
  albums: ContentCardItem[];
  onSelectAlbum: (item: ContentCardItem) => void;
}
