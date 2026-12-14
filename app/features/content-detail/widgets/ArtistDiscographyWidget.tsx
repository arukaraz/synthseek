"use client";

import { FilterSortDropdown } from "@components/ui/FilterSortDropdown";
import { useArtistDiscography } from "@hooks/api/queries/content-detail";
import { ghostButton } from "@theme/utilities/styles";
import { Disc3, Filter } from "lucide-react";
import { memo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  DISCOGRAPHY_EMPTY_KEY,
  DISCOGRAPHY_FILTER_LABEL_KEY,
  DISCOGRAPHY_FILTERS,
  DISCOGRAPHY_SORT_LABEL_KEY,
  DISCOGRAPHY_SORTS,
  RECORD_TYPE_COUNT_KEY,
  RECORD_TYPE_LABEL_KEY,
  RECORD_TYPE_SINGULAR_KEY,
} from "../components/Discography/constants";
import { Discography, DiscographySearch } from "../components/Discography";
import {
  albumMeta,
  filterDiscography,
  isDiscographyFilter,
  orderedGroups,
  searchDiscography,
  sortDiscography,
} from "../components/Discography/helpers";
import type { DiscographyGroup, DiscographyRecordType, DiscographySort } from "../components/Discography/types";
import { DetailEmpty, DetailSection } from "../components/DetailSection";
import { albumTarget, failedToLoad } from "../helpers";
import { useDiscographyView } from "../hooks/useDiscographyView";
import { discographyEmptyRow } from "../styles";
import type { ArtistDiscographyWidgetProps, ContentCardItem } from "../types";

function ArtistDiscographyWidgetComponent({
  catalogArtistId,
  artistName,
  onSelectAlbum,
}: ArtistDiscographyWidgetProps) {
  const { t } = useTranslation("contentDetail");
  const { t: tc } = useTranslation("components");
  const query = useArtistDiscography({ catalogArtistId, artistName });
  const { data, isLoading } = query;
  const view = useDiscographyView();

  const groups: DiscographyGroup[] = (data?.groups ?? []).map((group) => ({
    recordType: group.recordType,
    albums: group.albums.map((album) => ({
      id: album.externalId,
      title: album.title,
      subtitle: albumMeta(t, view.sort, album, group.recordType),
      image: album.image,
      inLibrary: album.inLibrary,
      libraryTrackCount: album.libraryTrackCount,
      totalTracks: album.totalTracks,
      releaseDate: album.releaseDate,
      fans: album.fans,
    })),
  }));

  const visibleGroups = orderedGroups(groups);
  const [active, setActive] = useState<DiscographyRecordType>(visibleGroups[0]?.recordType ?? "album");
  const activeGroup = visibleGroups.find((group) => group.recordType === active) ?? visibleGroups[0];
  const typeAlbums = activeGroup?.albums ?? [];
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searching = searchOpen && search.trim().length > 0;
  const shown = searching
    ? sortDiscography(
        searchDiscography(visibleGroups, search, (recordType) => t(RECORD_TYPE_SINGULAR_KEY[recordType])),
        view
      )
    : sortDiscography(filterDiscography(typeAlbums, view.filter), view);
  const owned = filterDiscography(typeAlbums, "inLibrary").length;
  const releases = activeGroup ? t(RECORD_TYPE_COUNT_KEY[activeGroup.recordType], { count: typeAlbums.length }) : "";
  const typeLabel = activeGroup ? t(RECORD_TYPE_LABEL_KEY[activeGroup.recordType]) : "";

  const handleSelect = (item: ContentCardItem) => {
    onSelectAlbum(albumTarget({ id: item.id, name: item.title, artistName, cover: item.image }));
  };

  const selectType = (value: string) => {
    const match = visibleGroups.find((group) => group.recordType === value);
    if (match) setActive(match.recordType);
  };

  const menu = activeGroup ? (
    <FilterSortDropdown<DiscographyRecordType, DiscographySort>
      dataCy="discography-filter-sort-trigger"
      align="end"
      triggerLabel={[
        typeLabel,
        view.filter === "all" ? null : t(DISCOGRAPHY_FILTER_LABEL_KEY[view.filter]),
        t(DISCOGRAPHY_SORT_LABEL_KEY[view.sort]),
      ]
        .filter(Boolean)
        .join(" · ")}
      filter={{
        value: activeGroup.recordType,
        onChange: selectType,
        options: visibleGroups.map((group) => ({
          value: group.recordType,
          label: t(RECORD_TYPE_LABEL_KEY[group.recordType]),
          count: group.albums.length,
        })),
        sectionLabel: t("discography.type"),
        sectionIcon: Disc3,
      }}
      filterGroups={[
        {
          id: "library",
          label: tc("filterSort.filterLabel"),
          icon: Filter,
          value: view.filter,
          onChange: (value) => {
            if (isDiscographyFilter(value)) view.setFilter(value);
          },
          options: DISCOGRAPHY_FILTERS.map((filter) => ({
            value: filter,
            label: t(DISCOGRAPHY_FILTER_LABEL_KEY[filter]),
            count: filterDiscography(typeAlbums, filter).length,
          })),
        },
      ]}
      sort={{
        value: view.sort,
        onChange: view.setSort,
        options: DISCOGRAPHY_SORTS.map((sort) => ({ value: sort, label: t(DISCOGRAPHY_SORT_LABEL_KEY[sort]) })),
      }}
      direction={{ value: view.direction, onChange: view.setDirection }}
    />
  ) : undefined;

  const closeSearch = () => {
    setSearchOpen(false);
    setSearch("");
  };

  const trailing = menu ? (
    <DiscographySearch
      open={searchOpen}
      query={search}
      onOpen={() => setSearchOpen(true)}
      onQueryChange={setSearch}
      onClose={closeSearch}
    >
      {menu}
    </DiscographySearch>
  ) : undefined;

  const subtitle = searching
    ? t("discography.search.summary", { count: shown.length, query: search.trim() })
    : view.filter === "all"
      ? t("discography.summary", { releases, inLibrary: owned })
      : t("discography.summaryFiltered", { shown: shown.length, releases });

  return (
    <DetailSection
      title={t("sections.discography")}
      isLoading={isLoading}
      errorMessage={failedToLoad(query) ? t("loadFailed") : null}
      skeletonHeight="h-56"
      lead={activeGroup ? { icon: Disc3, subtitle } : undefined}
      trailingSlot={trailing}
    >
      {!activeGroup ? (
        <DetailEmpty message={t("empty.discography")} />
      ) : searching && shown.length === 0 ? (
        <DetailEmpty message={t("discography.search.empty", { query: search.trim() })} />
      ) : !searching && shown.length === 0 && view.filter !== "all" ? (
        <div className={discographyEmptyRow()}>
          <DetailEmpty message={t(DISCOGRAPHY_EMPTY_KEY[view.filter], { type: typeLabel })} />
          <button
            type="button"
            className={ghostButton({ size: "sm", hover: "default" })}
            onClick={() => view.setFilter("all")}
          >
            {t("discography.showAll")}
          </button>
        </div>
      ) : (
        <Discography albums={shown} onSelectAlbum={handleSelect} />
      )}
    </DetailSection>
  );
}

export const ArtistDiscographyWidget = memo(ArtistDiscographyWidgetComponent);
