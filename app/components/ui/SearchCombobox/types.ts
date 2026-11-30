import type { Ref } from "react";

export interface SearchComboboxOption {
  value: string;
  label: string;
  hint?: string;
}

export type SearchComboboxPickSource = "keyboard" | "pointer";

export interface SearchComboboxProps {
  inputRef?: Ref<HTMLInputElement>;
  label: string;
  placeholder: string;
  selected?: string;
  options: readonly SearchComboboxOption[];
  query: string;
  onQueryChange: (query: string) => void;
  onPick: (option: SearchComboboxOption, source: SearchComboboxPickSource) => void;
  emptyText?: string;
  loading?: boolean;
  wholeLabels?: boolean;
}
