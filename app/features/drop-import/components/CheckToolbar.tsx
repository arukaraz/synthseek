"use client";

import { Filter } from "lucide-react";
import { useTranslation } from "react-i18next";

import { FilterSortDropdown } from "@components/ui/FilterSortDropdown";
import { Input } from "@components/ui/Input";

import { checkSearch, checkToolbar } from "../styles";
import type { CheckToolbarProps } from "../types";

export function CheckToolbar<F extends string>({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  filterLabel,
  options,
}: CheckToolbarProps<F>) {
  const { t } = useTranslation("library");

  return (
    <div className={checkToolbar()}>
      <Input
        type="search"
        size="sm"
        className={checkSearch()}
        value={query}
        placeholder={t("dropImport.check.filter.search")}
        aria-label={t("dropImport.check.filter.search")}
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
