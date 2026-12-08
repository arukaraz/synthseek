"use client";

import { Filter } from "lucide-react";
import { useTranslation } from "react-i18next";

import { FilterSortDropdown } from "@components/ui/FilterSortDropdown";
import { Input } from "@components/ui/Input";

import { checkSearch, checkToolbar } from "../../styles";
import type { ReviewToolbarProps } from "./types";

export function ReviewToolbar<F extends string>({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  filterLabel,
  options,
}: ReviewToolbarProps<F>) {
  const { t } = useTranslation("library");

  return (
    <div className={checkToolbar()}>
      <Input
        type="search"
        size="sm"
        className={checkSearch()}
        value={query}
        placeholder={t("dropImport.toolbar.search")}
        aria-label={t("dropImport.toolbar.search")}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <FilterSortDropdown<F>
        triggerIcon={Filter}
        align="end"
        filter={{ value: filter, onChange: onFilterChange, sectionLabel: filterLabel, options }}
      />
    </div>
  );
}
