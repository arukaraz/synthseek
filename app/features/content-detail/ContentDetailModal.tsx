"use client";

import { BottomSheet } from "@components/ui/BottomSheet";
import { DialogDescription, DialogTitle } from "@components/ui/Dialog";
import { useAlbumDetail, useArtistIdentity, usePlaylistDetail } from "@hooks/api/queries/content-detail";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { AlbumDetailBody } from "./components/AlbumDetailBody";
import { ArtistDetailBody } from "./components/ArtistDetailBody";
import { DetailBackButton } from "./components/DetailBackButton";
import { DetailMiniHeader } from "./components/DetailMiniHeader";
import { LibraryArtistBody } from "./components/LibraryArtistBody";
import { PlaylistDetailBody } from "./components/PlaylistDetailBody";
import { PlaylistWorkshop, WorkshopSurface } from "./components/PlaylistWorkshop";
import { ContentDetailActionsProvider } from "./ContentDetailActionsContext";
import { ContentDetailCloseProvider } from "./ContentDetailCloseContext";
import { MINI_HEADER_SCROLL_THRESHOLD, MISSING_CATALOG_IDS } from "./constants";
import { keepEscapeOnRevertingField, reviewTarget, showsInLibraryPill } from "./helpers";
import { useContentDetail } from "./hooks/useContentDetail";
import { backBar, modalContainer, modalShell } from "./styles";
import type { ContentDetailModalProps } from "./types";
import { ArtistReviewSwitchWidget } from "./widgets";

export function ContentDetailModal({ open, session, onClose, target, actions }: ContentDetailModalProps) {
  const { t } = useTranslation("contentDetail");
  const { current, previous, canGoBack, navigateTo, replaceCurrent, goBack, handleOpenChange } = useContentDetail({
    open,
    target,
    session,
  });
  const pathname = usePathname();
  const showInLibraryPill = showsInLibraryPill(pathname);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [miniVisible, setMiniVisible] = useState(false);
  const [workshopId, setWorkshopId] = useState<string | null>(null);
  const [workshopOnly, setWorkshopOnly] = useState(false);
  const openKey = open ? String(session) : null;
  const [seenOpenKey, setSeenOpenKey] = useState<string | null>(null);

  if (openKey !== seenOpenKey) {
    setSeenOpenKey(openKey);
    if (openKey !== null) {
      const direct = target?.openWorkshop === true;
      setWorkshopId(direct ? target.id : null);
      setWorkshopOnly(direct);
    }
  }

  const currentId = current?.id ?? null;
  const isArtist = current?.mode === "artist";
  const isAlbum = current?.mode === "album";
  const isPlaylist = current?.mode === "playlist";
  const { data: identity } = useArtistIdentity({
    catalogArtistId: isArtist ? (current?.id ?? "") : "",
    artistName: current?.artistName ?? "",
    enabled: isArtist,
  });
  const { data: album } = useAlbumDetail({
    catalogAlbumId: isAlbum ? (current?.id ?? "") : "",
    enabled: !!current && isAlbum,
  });
  const isLibraryPlaylist =
    isPlaylist && (current?.playlistSource ?? (current?.preloadedTracks ? "preloaded" : "library")) === "library";
  const { data: playlist } = usePlaylistDetail({
    playlistId: isLibraryPlaylist ? (current?.id ?? "") : "",
    enabled: !!current && isLibraryPlaylist,
  });

  useEffect(() => {
    setMiniVisible(false);
    if (shellRef.current) shellRef.current.scrollTop = 0;
  }, [currentId]);

  const close = useCallback(() => handleOpenChange(false, onClose), [handleOpenChange, onClose]);

  const workshopOpen = open && workshopId !== null;
  const workshopPathRef = useRef(pathname);
  useEffect(() => {
    if (workshopPathRef.current === pathname) return;
    workshopPathRef.current = pathname;
    if (workshopOpen) close();
  }, [pathname, workshopOpen, close]);

  if (!open && workshopId !== null) setWorkshopId(null);

  if (!current) return null;

  if (open && isLibraryPlaylist && workshopId === current.id) {
    const exitWorkshop = workshopOnly ? close : () => setWorkshopId(null);
    return (
      <WorkshopSurface open name={playlist?.name ?? current.name} onExit={exitWorkshop}>
        <ContentDetailActionsProvider actions={actions}>
          <PlaylistWorkshop
            key={current.id}
            target={current}
            onExit={exitWorkshop}
            onClose={close}
            onNavigate={navigateTo}
          />
        </ContentDetailActionsProvider>
      </WorkshopSurface>
    );
  }

  const heroImage = (isArtist ? identity?.image : isPlaylist ? playlist?.cover : album?.cover) ?? current.cover;

  const backLabel = previous ? previous.name : t("backFallback");
  const backAriaLabel = previous ? t("back", { name: previous.name }) : t("backFallback");

  return (
    <BottomSheet
      open={open}
      onOpenChange={(nextOpen) => handleOpenChange(nextOpen, onClose)}
      size="full"
      placement="overlay"
      className={modalContainer()}
      aria-describedby="content-detail-description"
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        shellRef.current?.focus();
      }}
      onEscapeKeyDown={keepEscapeOnRevertingField}
    >
      <ContentDetailActionsProvider actions={actions}>
        <ContentDetailCloseProvider onClose={close}>
          <DialogTitle className="sr-only">{t("dialogTitle", { name: current.name })}</DialogTitle>
          <DialogDescription id="content-detail-description" className="sr-only">
            {t("dialogDescription", { name: current.name })}
          </DialogDescription>

          <div
            ref={shellRef}
            tabIndex={-1}
            className={modalShell()}
            onScroll={(event) => setMiniVisible(event.currentTarget.scrollTop > MINI_HEADER_SCROLL_THRESHOLD)}
          >
            <DetailMiniHeader
              name={current.name}
              cover={heroImage}
              mode={current.mode}
              canGoBack={canGoBack}
              onBack={goBack}
              backAriaLabel={backAriaLabel}
              visible={miniVisible}
            />

            {canGoBack ? (
              <div className={backBar()}>
                <DetailBackButton label={backLabel} ariaLabel={backAriaLabel} onClick={goBack} />
              </div>
            ) : null}

            {current.review ? (
              <ArtistReviewSwitchWidget
                review={current.review}
                onSwitch={(next) => replaceCurrent(reviewTarget(next))}
              />
            ) : null}

            {current.mode === "artist" && current.review && MISSING_CATALOG_IDS.has(current.id) ? (
              <LibraryArtistBody
                key={current.review.sides[current.review.current].libraryArtistId}
                name={current.name}
                libraryArtistId={current.review.sides[current.review.current].libraryArtistId}
                onClose={close}
              />
            ) : current.mode === "artist" ? (
              <ArtistDetailBody key={current.id} target={current} onClose={close} onNavigate={navigateTo} />
            ) : current.mode === "playlist" ? (
              <PlaylistDetailBody
                key={current.id}
                target={current}
                onClose={close}
                onNavigate={navigateTo}
                onOpenWorkshop={() => {
                  setWorkshopOnly(false);
                  setWorkshopId(current.id);
                }}
                showInLibraryPill={showInLibraryPill}
              />
            ) : (
              <AlbumDetailBody
                key={current.id}
                target={current}
                onClose={close}
                onNavigate={navigateTo}
                showInLibraryPill={showInLibraryPill}
              />
            )}
          </div>
        </ContentDetailCloseProvider>
      </ContentDetailActionsProvider>
    </BottomSheet>
  );
}
