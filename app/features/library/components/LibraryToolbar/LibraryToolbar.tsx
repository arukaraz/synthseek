"use client";

import { Input } from "@components/ui/Input";
import { useDebouncedDraft } from "@hooks/ui/useDebouncedDraft";
import { Search, SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ImportLibraryMenu } from "../ImportLibraryMenu";
import { LibraryFilterSortMenu } from "../LibraryFilterSortMenu";
import { AddStationButton } from "../StationsViewMode/AddStationButton";
import { controlButton, filtersBadge, searchBox, searchField, searchIcon, toolbarRow } from "./styles";
import type { LibraryToolbarProps } from "./types";

export function LibraryToolbar({
  controller,
  searchValue,
  searchPlaceholderKey,
  onSearchChange,
  onViewChange,
  defaultView,
  onSetDefaultView,
  onOpenFilters,
  activeFilterCount,
  onAddStation,
}: LibraryToolbarProps) {
  const { t } = useTranslation("library");
  const [input, setInput] = useDebouncedDraft(searchValue, onSearchChange);

  return (
    <div className={toolbarRow()}>
      <LibraryFilterSortMenu
        controller={controller}
        onViewChange={onViewChange}
        defaultView={defaultView}
        onSetDefaultView={onSetDefaultView}
      />

      <div className={searchBox()}>
        <Search className={searchIcon()} />
        <Input
          size="sm"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t(searchPlaceholderKey)}
          className={searchField()}
          aria-label={t("page.toolbar.searchAria")}
        />
      </div>

      {onAddStation ? <AddStationButton onClick={onAddStation} /> : null}

      <ImportLibraryMenu />

      <button
        type="button"
        onClick={onOpenFilters}
        className={`${controlButton()} lg:hidden`}
        aria-label={t("page.toolbar.openFilters")}
      >
        <SlidersHorizontal className="size-4" />
        {activeFilterCount > 0 ? <span className={filtersBadge()}>{activeFilterCount}</span> : null}
      </button>
    </div>
  );
}
