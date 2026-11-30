"use client";

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SearchCombobox } from "@components/ui/SearchCombobox";
import { useCitySearch } from "@hooks/api/queries/concerts/useCitySearch";
import { useDebounce } from "@hooks/ui/useDebounce";
import { useDesktopAutoFocus } from "@hooks/ui/useDesktopAutoFocus";
import { cityLabel } from "@utils/show-format";

import type { CityPickerProps } from "./types";

export function CityPicker({ onPick }: CityPickerProps) {
  const { t } = useTranslation("follows");
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  useDesktopAutoFocus(input);
  const wanted = useDebounce(query);
  const search = useCitySearch(wanted);
  const options = (search.data?.cities ?? []).map((city) => ({ value: city.id, label: cityLabel(city) }));

  return (
    <SearchCombobox
      inputRef={input}
      label={t("shows.searchCity")}
      placeholder={t("shows.searchCity")}
      options={options}
      query={query}
      onQueryChange={setQuery}
      onPick={(option, source) => onPick(option.value, source)}
      emptyText={t("shows.noCity")}
      loading={search.isFetching || wanted !== query}
      wholeLabels
    />
  );
}
