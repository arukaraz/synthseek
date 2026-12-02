import type { ContentType } from "@api/__generated__/types";
import type { ParseKeys } from "i18next";

export type FilterType = ContentType | "all";

export interface FilterTab {
  value: FilterType;
  labelKey: ParseKeys<"search">;
}

export interface Result {
  id: string;
  type: ContentType;
  name: string;
  artist: string;
  album?: string;
  image?: string;
  year?: string;
  trackCount?: number;
}

export interface FilterTabsProps {
  tabs: FilterTab[];
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}
