import { ContentType, type FilterType, type MusicItem } from "@api/__generated__/types";
import { getSecondaryInfo, transformResultForDisplay } from "@features/search/components/Results/helpers";
import { SETTINGS_ROOT, SETTINGS_SEARCH_PARAM } from "@features/settings/constants";
import i18n from "@locale";

import {
  OMNI_LIBRARY_PARAMS,
  OMNI_LIBRARY_TABS,
  OMNI_LIST_ID,
  OMNI_REQUEST_SORTS,
  OMNI_REQUESTS_PARAMS,
} from "./constants";
import type { OmniGotoOption, OmniOption, OmniOptionText } from "./types";

export function scopeTypes(scope: FilterType): ContentType[] {
  return scope === "all" ? [...ContentType.options] : [scope];
}

export function resultOption(item: MusicItem): OmniOption {
  const display = transformResultForDisplay(item);
  return {
    kind: "result",
    key: `${item.type}:${item.id}`,
    title: display.name,
    subtitle: getSecondaryInfo(display) || display.artist,
    image: display.image,
    type: item.type,
    item,
  };
}

export function omniOptions(
  query: string,
  recent: readonly string[],
  results: readonly OmniOption[],
  gotos: readonly OmniOption[]
): OmniOption[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return [...recent.map((entry): OmniOption => ({ kind: "recent", key: `recent:${entry}`, query: entry })), ...gotos];
  }
  return [...results, { kind: "seeAll", key: "see-all", query: trimmed }, ...gotos];
}

export function optionText(option: OmniOption): OmniOptionText {
  switch (option.kind) {
    case "result":
      return { title: option.title, subtitle: option.subtitle };
    case "recent":
      return { title: option.query, subtitle: "" };
    case "seeAll":
      return {
        title: i18n.t("components:header.omni.seeAll", { query: option.query }),
        subtitle: i18n.t("components:header.omni.seeAllHint"),
      };
    case "goto":
      return { title: option.title, subtitle: option.subtitle };
  }
}

export function gotoHref(option: OmniGotoOption, draft: string, scope: FilterType): string {
  const query = draft.trim();
  if (!query) return option.href;
  const params = new URLSearchParams();
  switch (option.destination) {
    case "library":
      if (scope !== "all") params.set(OMNI_LIBRARY_PARAMS.tab, OMNI_LIBRARY_TABS[scope]);
      params.set(OMNI_LIBRARY_PARAMS.query, query);
      return `${option.href}?${params.toString()}`;
    case "requests": {
      params.set(OMNI_REQUESTS_PARAMS.query, query);
      const sort = scope === "all" ? null : OMNI_REQUEST_SORTS[scope];
      if (sort !== null) params.set(OMNI_REQUESTS_PARAMS.sort, sort);
      return `${option.href}?${params.toString()}`;
    }
    case "settings":
      params.set(SETTINGS_SEARCH_PARAM, query);
      return `${SETTINGS_ROOT}?${params.toString()}`;
  }
}

export function optionId(index: number): string {
  return `${OMNI_LIST_ID}-${index}`;
}
