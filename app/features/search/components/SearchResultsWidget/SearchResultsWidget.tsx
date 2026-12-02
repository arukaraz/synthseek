"use client";

import type { FilterType } from "@api/__generated__/types";
import { EmptyState } from "@components/ui/EmptyState";
import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";

import { SEARCH_PAGE_TABS } from "../../constants";
import { FilterTabs } from "../Results/FilterTabs";
import { SearchOverview } from "../SearchOverview";
import { SearchTypeResults } from "../SearchTypeResults";
import { filterTabsContainer } from "../styles";
import { getActiveFilter } from "./helpers";

export function SearchResultsWidget() {
  const { t } = useTranslation("search");
  const router = useRouter();
  const searchParams = useSearchParams();

  const query = (searchParams.get("q") ?? "").trim();
  const activeFilter: FilterType = getActiveFilter(searchParams.get("filter"), "all");

  const handleFilterChange = (filter: FilterType) => {
    const params = new URLSearchParams(searchParams.toString());
    if (filter === "all") params.delete("filter");
    else params.set("filter", filter);
    router.replace(`/search?${params.toString()}`, { scroll: false });
  };

  if (!query) {
    return (
      <EmptyState
        icon={Search}
        title={t("results.emptyState.start.title")}
        description={t("results.emptyState.start.description")}
      />
    );
  }

  return (
    <div className="flex h-full flex-col" data-cy="search-results">
      <div className="border-fg/10 flex-shrink-0 border-b">
        <div className="p-4 pb-3 sm:p-6 sm:pb-4">
          <h2 className="text-fg text-base font-semibold sm:text-lg" data-cy="result-count">
            {t("results.headingFor", { query })}
          </h2>
        </div>
        <div className={filterTabsContainer()}>
          <FilterTabs tabs={SEARCH_PAGE_TABS} activeFilter={activeFilter} onFilterChange={handleFilterChange} />
        </div>
      </div>

      <div className="player-clearance flex-1 overflow-auto">
        <div className="p-4 sm:p-6">
          {activeFilter === "all" ? (
            <SearchOverview query={query} onSeeAll={handleFilterChange} />
          ) : (
            <SearchTypeResults key={activeFilter} query={query} type={activeFilter} />
          )}
        </div>
      </div>
    </div>
  );
}
