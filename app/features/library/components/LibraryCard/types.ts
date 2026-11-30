import type { RequestStatus } from "@api/__generated__/types";
import type { LibraryAlbumItem, LibraryArtistItem, LibraryPlaylistItem } from "@hooks/api/queries/library/types";
import type { CheckboxPreview } from "@components/ui/Checkbox";
import type { ReactNode } from "react";

import type { AlbumSelection, CardChrome, LibraryDensity, LibraryFileActions } from "../../types";

export interface LibraryCardGridProps {
  children: ReactNode;
  ariaLabel: string;
  density?: LibraryDensity;
}

export interface LibraryInfiniteGridProps<TItem> {
  items: TItem[];
  total?: number;
  ariaLabel: string;
  density?: LibraryDensity;
  renderCard: (item: TItem) => ReactNode;
  getCardId: (item: TItem) => string;
  scrollRoot: HTMLElement | null;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
}

export type CardPlayOrder = "inOrder" | "shuffled";

export interface CardPlayButtonProps {
  name: string;
  order: CardPlayOrder;
  onPlay: () => Promise<unknown>;
  placement: "corner" | "inline";
}

export interface RowPrimaryButtonProps {
  label: string;
  pressed?: boolean;
  children: ReactNode;
}

export type StatusDotTone = "complete" | "failed" | "active" | "idle";

export interface CardStatusDotProps {
  status: RequestStatus;
}

export interface LibraryListRowProps {
  title: string;
  subtitle: string;
  openLabel: string;
  artwork: ReactNode;
  round?: boolean;
  highlighted?: boolean;
  onOpen?: () => void;
  trailing?: ReactNode;
  selection?: CardSelection;
  selectLabel?: string;
  onHold?: () => void;
}

export interface CardArtworkProps {
  src: string | null | undefined;
  name: string;
  sizes: string;
}

export interface CardCoverActionsProps {
  name: string;
  order: CardPlayOrder;
  onPlay: () => Promise<unknown>;
}

export interface CardSelection {
  selected: boolean;
  selecting: boolean;
  preview: CheckboxPreview;
  onToggle: (extend: boolean) => void;
  onHover: (hovered: boolean) => void;
}

export type CardCoverTone = "none" | "selected" | "select" | "clear";

export interface AlbumCardProps {
  item: LibraryAlbumItem;
  showLibraryPaths?: boolean;
  onOpen?: () => void;
  onPlay?: () => Promise<unknown>;
  menu?: ReactNode;
  selection?: CardSelection;
  chrome?: CardChrome;
  onHold?: () => void;
}

export interface AlbumSelectionBarProps {
  items: LibraryAlbumItem[];
  selection: AlbumSelection;
  fileActions: LibraryFileActions;
  onEnqueue: (albums: LibraryAlbumItem[]) => Promise<boolean>;
}

export interface AlbumCardMenuProps {
  item: LibraryAlbumItem;
  onEnqueue: () => void;
  fileActions: LibraryFileActions;
}

export interface ArtistCardProps {
  item: LibraryArtistItem;
  image?: string | null;
  isResolving?: boolean;
  onOpen?: () => void;
  onPlay?: () => Promise<unknown>;
  chrome?: CardChrome;
}

export interface LibraryArtistCardProps {
  item: LibraryArtistItem;
  resolveEnabled: boolean;
  onOpen?: () => void;
  onPlay?: () => Promise<unknown>;
  chrome?: CardChrome;
  variant?: "card" | "row";
}

export interface PlaylistCardProps {
  item: LibraryPlaylistItem;
  onOpen?: () => void;
  onPlay?: () => Promise<unknown>;
  onOpenWorkshop?: () => void;
  chrome?: CardChrome;
}

export interface PlaylistVisibilityMarkProps {
  visibility: LibraryPlaylistItem["visibility"];
}

export interface PlaylistCardMenuProps {
  item: LibraryPlaylistItem;
  onOpenWorkshop?: () => void;
}
