"use client";

import { useRequestSummary } from "@hooks/api";
import { useDebouncedDraft } from "@hooks/ui/useDebouncedDraft";
import { useUrlParam } from "@hooks/ui/useUrlParam";
import { cn } from "@utils/cn";
import { useState } from "react";
import { toolbarContainer } from "../styles";
import { REQUESTS_URL_PARAMS } from "../../types";
import { FilterSortMenu } from "./FilterSortMenu";
import { RequestsToolbarMenu } from "./RequestsToolbarMenu";
import { ReviewQueueButton } from "./ReviewQueueButton";
import { SearchInput } from "./SearchInput/SearchInput";

export function Toolbar() {
  const { data: summary } = useRequestSummary();
  const [urlSearchQuery, setUrlSearchQuery] = useUrlParam("q", REQUESTS_URL_PARAMS.q);

  const [searchInput, setSearchInput] = useDebouncedDraft(urlSearchQuery, (next) => setUrlSearchQuery(next || null));

  const [searchOpened, setSearchOpened] = useState(false);
  const isSearchOpen = searchOpened || searchInput.length > 0;
  const hasItems = (summary?.total ?? 0) > 0;

  return (
    <div className={toolbarContainer()}>
      <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
        <div className={cn("flex items-center gap-1.5 sm:gap-2", isSearchOpen && "hidden sm:flex")}>
          <FilterSortMenu />
        </div>

        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          isOpen={isSearchOpen}
          onOpenChange={setSearchOpened}
        />
      </div>

      <div className={cn("flex shrink-0 items-center gap-1.5 sm:gap-2", isSearchOpen && "hidden sm:flex")}>
        <ReviewQueueButton />
        <RequestsToolbarMenu hasItems={hasItems} />
      </div>
    </div>
  );
}
