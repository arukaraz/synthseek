import type { SearchComboboxOption } from "@components/ui/SearchCombobox";

import type { SetNeverList } from "../WidgetWorkshop/PlaylistSteps/types";
import type { NEVER_KINDS } from "./constants";

export type NeverKind = (typeof NEVER_KINDS)[number];

export interface NeverEntry {
  kind: NeverKind;
  value: string;
}

export interface NeverSource {
  id: string;
  name: string;
  never: SetNeverList;
}

export interface VetoListProps {
  label: string;
  placeholder: string;
  entries: readonly { value: string; label: string }[];
  options: readonly SearchComboboxOption[];
  query: string;
  onQueryChange: (query: string) => void;
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
}

export interface NeverControlsProps {
  never: SetNeverList;
  limits: { neverMax: number; neverRatingMax: number };
  excludeSource: string | null;
  onChange: (never: SetNeverList) => void;
}

export interface NeverKindMenuProps {
  kind: NeverKind;
  onChange: (kind: NeverKind) => void;
}

export interface NeverSearchProps {
  kind: Exclude<NeverKind, "rating">;
  never: SetNeverList;
  onAdd: (entry: NeverEntry) => void;
}

export interface NeverRatingProps {
  never: SetNeverList;
  max: number;
  onAdd: (entry: NeverEntry) => void;
}

export interface NeverTagsProps {
  never: SetNeverList;
  onRemove: (entry: NeverEntry) => void;
}

export interface CopyFromMenuProps {
  excludeSource: string | null;
  onCopy: (source: SetNeverList) => void;
}
