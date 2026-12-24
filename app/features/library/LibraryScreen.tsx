"use client";

import type { LibraryAlbumItem } from "@hooks/api/queries/library/types";
import { PHONE_QUERY } from "@hooks/ui/constants";
import { useLocalStorage } from "@hooks/ui/useLocalStorage";
import { useMediaQuery } from "@hooks/ui/useMediaQuery";
import { useSelection } from "@hooks/ui/useSelection";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { useState } from "react";

import { AlbumsViewMode } from "./components/AlbumsViewMode";
import { ArtistsViewMode } from "./components/ArtistsViewMode";
import { ImportBatchFromLink } from "./components/ImportBatchFromLink";
import { LibraryFileFlow } from "./components/LibraryFileFlow";
import { LibraryToolbar } from "./components/LibraryToolbar/LibraryToolbar";
import { LocalTrackFlow } from "./components/LocalTrackFlow";
import { NewPlaylistFlow } from "./components/NewPlaylistFlow";
import { PlaylistsViewMode } from "./components/PlaylistsViewMode";
import { AddStationDialog, StationsViewMode } from "./components/StationsViewMode";
import { TracksViewMode } from "./components/TracksViewMode";
import { LIBRARY_DENSITY_STORAGE_KEY } from "./constants";
import { countActiveFilters, isLibraryDensity, spendsSelection } from "./helpers";
import { useLibraryFileRequest } from "./hooks/useLibraryFileRequest";
import { useLibraryLocalRequest } from "./hooks/useLibraryLocalRequest";
import { useLibrarySelection } from "./hooks/useLibrarySelection";
import { useLibraryUrlState } from "./hooks/useLibraryUrlState";
import { libraryBody, libraryScreen, libraryToolbarRow } from "./styles";
import type { LibraryView, LibraryViewShell, NewPlaylistRequest } from "./types";

export function LibraryScreen() {
  const controller = useLibraryUrlState();
  const trackSelection = useLibrarySelection();
  const albumSelection = useSelection<LibraryAlbumItem>();
  const fileRequest = useLibraryFileRequest();
  const localRequest = useLibraryLocalRequest();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [storedDensity, setDensity] = useLocalStorage(LIBRARY_DENSITY_STORAGE_KEY, "comfortable", isLibraryDensity);
  const density = isLibraryDensity(storedDensity) ? storedDensity : "comfortable";
  const phone = useMediaQuery(PHONE_QUERY);
  const { isAdmin } = useAuthContext();
  const [selectMode, setSelectMode] = useState(false);
  const [addingStation, setAddingStation] = useState(false);
  const [newPlaylist, setNewPlaylist] = useState<NewPlaylistRequest | null>(null);
  const onAddStation = controller.view === "stations" ? () => setAddingStation(true) : undefined;
  const onNewPlaylist = controller.view === "playlists" ? () => setNewPlaylist({ sourceId: null }) : undefined;

  const clearSelections = () => {
    trackSelection.clear();
    albumSelection.clear();
  };

  const handleSelectModeChange = (on: boolean) => {
    if (!on) clearSelections();
    setSelectMode(on);
  };

  const leaveView = () => {
    clearSelections();
    setSelectMode(false);
  };

  const handleViewChange = (view: LibraryView) => {
    leaveView();
    controller.setTab(view);
  };

  const handleShowArtistTracks = (artist: string) => {
    leaveView();
    controller.showArtistTracks(artist);
  };

  const activeFilterCount = countActiveFilters(controller.filters);
  const shell: LibraryViewShell = {
    filtersOpen,
    onFiltersOpenChange: setFiltersOpen,
    onViewChange: handleViewChange,
    onShowArtistTracks: handleShowArtistTracks,
    density,
    onDensityChange: setDensity,
    phone,
    admin: isAdmin,
    selectMode: phone && selectMode,
    onSelectModeChange: handleSelectModeChange,
    onAddStation,
    onNewPlaylist,
    onClonePlaylist: (sourceId) => setNewPlaylist({ sourceId }),
  };
  const viewProps = { controller, shell };

  if (!controller.ready) return <div className={libraryScreen()} />;

  return (
    <div className={libraryScreen()}>
      <div className={libraryToolbarRow()}>
        <LibraryToolbar
          controller={controller}
          searchValue={controller.search}
          searchPlaceholderKey={controller.config.searchPlaceholderKey}
          onSearchChange={controller.setSearch}
          onViewChange={handleViewChange}
          onOpenFilters={() => setFiltersOpen(true)}
          activeFilterCount={activeFilterCount}
          onAddStation={onAddStation}
          onNewPlaylist={onNewPlaylist}
        />
      </div>

      <div className={libraryBody()}>
        {controller.view === "tracks" ? (
          <TracksViewMode
            {...viewProps}
            selection={trackSelection}
            fileActions={fileRequest.actions}
            localActions={localRequest.actions}
          />
        ) : null}
        {controller.view === "albums" ? (
          <AlbumsViewMode {...viewProps} selection={albumSelection} fileActions={fileRequest.actions} />
        ) : null}
        {controller.view === "artists" ? <ArtistsViewMode {...viewProps} /> : null}
        {controller.view === "playlists" ? <PlaylistsViewMode {...viewProps} /> : null}
        {controller.view === "stations" ? <StationsViewMode {...viewProps} /> : null}
      </div>

      {controller.view === "stations" ? (
        <AddStationDialog open={addingStation} onOpenChange={setAddingStation} />
      ) : null}

      <LibraryFileFlow
        {...fileRequest.flowProps}
        onStarted={(request) => {
          if (spendsSelection(request)) clearSelections();
        }}
      />
      <NewPlaylistFlow request={newPlaylist} onClose={() => setNewPlaylist(null)} />
      <LocalTrackFlow {...localRequest.flowProps} />
      <ImportBatchFromLink />
    </div>
  );
}
