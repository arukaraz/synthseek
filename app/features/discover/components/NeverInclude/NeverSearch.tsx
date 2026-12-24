"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { SearchCombobox } from "@components/ui/SearchCombobox";

import { useNeverOptions } from "../../hooks/useNeverOptions";
import type { NeverSearchProps } from "./types";

export function NeverSearch({ kind, never, onAdd }: NeverSearchProps) {
  const { t } = useTranslation("widgets");
  const [query, setQuery] = useState("");
  const options = useNeverOptions({ kind, never }, query);
  const label = t(`neverInclude.search.${kind}`);

  return (
    <SearchCombobox
      label={label}
      placeholder={label}
      options={options}
      query={query}
      onQueryChange={setQuery}
      onPick={(option) => onAdd({ kind, value: option.value })}
      emptyText={t("neverInclude.noMatch")}
    />
  );
}
