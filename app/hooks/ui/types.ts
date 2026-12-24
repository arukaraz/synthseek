import type { ContentType, MusicItem, MusicTrack } from "@api/__generated__/types";
import type { ConfigRequestMode, KeepRequestingControl } from "@features/search/components/ConfigRequestModal/types";
import type { DetailTarget } from "@features/content-detail";
import type { LucideIcon } from "lucide-react";
import type { MouseEventHandler, PointerEventHandler, RefObject } from "react";

export interface LongPressHandlers {
  onPointerDown: PointerEventHandler<HTMLElement>;
  onPointerMove: PointerEventHandler<HTMLElement>;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  onContextMenu: MouseEventHandler<HTMLElement>;
}

export interface UseSheetDragOptions {
  onDismiss: () => void;
  enabled?: boolean;
}

export type SheetDragPhase = "idle" | "pending" | "drag" | "ignore";

export interface RequestContext {
  parentAlbum?: MusicItem;
}

export interface UseInfiniteScrollArgs {
  root: HTMLElement | null;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

export interface PrimaryNavItem {
  href: string;
  icon: LucideIcon;
  label: string;
  isActive: boolean;
}

export interface FlowState {
  selectedResult: MusicItem | null;
  directTarget: DetailTarget | null;
  showContentDetailModal: boolean;
  showConfigRequestModal: boolean;
  selectedContentToRequest: MusicItem | null;
  parentAlbumFromContext: MusicItem | null;
  preloadedTracks: MusicTrack[] | null;
  configRequestMode: ConfigRequestMode;
  detailSession: number;
  configFromDetail: boolean;
  keepRequesting: boolean;
}

export interface ContentDetailModalFlowProps {
  open: boolean;
  session: number;
  onClose: () => void;
  onRequestClick: (item: MusicItem, context?: RequestContext) => void;
  onRequestArtistLidarr: (artist: MusicItem) => void;
}

export interface ConfigRequestModalFlowProps {
  isOpen: boolean;
  item: MusicItem | null;
  itemType: ContentType;
  mode: ConfigRequestMode;
  onClose: () => void;
  parentAlbum: MusicItem | null;
  preloadedTracks: MusicTrack[] | undefined;
  onSuccess: () => void;
  keepRequesting: KeepRequestingControl | undefined;
}

export interface UseContentRequestModalsResult {
  selectedResult: MusicItem | null;
  directTarget: DetailTarget | null;
  selectedContentToRequest: MusicItem | null;
  openForResult: (result: MusicItem) => void;
  openForTarget: (target: DetailTarget) => void;
  requestContent: (requestedItem: MusicItem, context?: RequestContext) => void;
  requestArtistLidarr: (artist: MusicItem) => void;
  requestPlaylistConfig: (playlist: MusicItem, preloadedTracks: MusicTrack[]) => void;
  requestArtistTracksConfig: (artist: MusicItem, tracks: MusicTrack[]) => void;
  contentDetailModalProps: ContentDetailModalFlowProps;
  configModalProps: ConfigRequestModalFlowProps;
}

export type SetupRedirectContext = "app" | "login" | "setup";

export type SetupTarget = "stay" | "home" | "setup" | "loginToSetup" | "loginBack" | "returnPath";

export interface SetupTargetInput {
  context: SetupRedirectContext;
  setupRequired: boolean;
  tokenRequired: boolean;
  signedIn: boolean;
  isAdmin: boolean;
}

export type SetupGate =
  | { status: "resolving" }
  | { status: "error"; retry: () => void }
  | { status: "redirecting" }
  | { status: "ready" };

export type PlexPinPhase = "idle" | "pending" | "completed" | "error";

export interface PlexPinStart {
  pinId: string;
  authUrl: string;
}

export type PlexPinFailure = { kind: "popupBlocked" } | { kind: "timeout" } | { kind: "failed"; error: unknown };

export interface UsePlexPinPopupOptions<TResolved> {
  start: () => Promise<PlexPinStart>;
  poll: (pinId: string) => Promise<TResolved | null>;
  onResolved: (resolved: TResolved) => void;
  onFailure?: (failure: PlexPinFailure) => void;
  popupBlockedMessage?: string;
  timeoutMessage?: string;
  errorFallbackMessage?: string;
}

export interface PlexPinSession {
  authUrl: string;
  expiresAt: number;
}

export interface UsePlexPinPopupResult {
  start: () => Promise<void>;
  reset: () => void;
  phase: PlexPinPhase;
  session: PlexPinSession | null;
  isPending: boolean;
}

export interface UseAutoRetryOptions {
  onRetry: () => void;
  baseDelayMs?: number;
  maxDelayMs?: number;
}

export interface UseAutoRetryResult {
  retryNow: () => void;
  isRetrying: boolean;
}

export interface UseTapToOpenOptions {
  moveThreshold?: number;
  tapTimeout?: number;
}

export interface TapToOpenTriggerProps {
  onPointerDown: PointerEventHandler;
  onPointerUp: PointerEventHandler;
  onPointerCancel: PointerEventHandler;
}

export interface TapToOpenResult {
  open: boolean;
  setOpen: (open: boolean) => void;
  onOpenChange: (open: boolean) => void;
  triggerProps: TapToOpenTriggerProps;
}

export interface UseStarPickingResult {
  open: boolean;
  show: () => void;
  close: (byKeyboard: boolean) => void;
  containerRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export interface UseDismissableResult<TElement extends HTMLElement> {
  open: boolean;
  toggle: () => void;
  close: () => void;
  containerRef: RefObject<TElement | null>;
}

export interface ClientPagination<T> {
  visible: T[];
  paginated: boolean;
  page: number;
  pageCount: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export type ScrollAxis = "x" | "y";

export interface ScrollMetrics {
  scrollTop: number;
  scrollLeft: number;
  scrollHeight: number;
  scrollWidth: number;
  clientHeight: number;
  clientWidth: number;
}

export interface ScrollEdges {
  start: boolean;
  end: boolean;
}

export interface ImportReviewLaunch {
  open: boolean;
  focusTrackId: string | null;
}

export interface ScrollEdgesState<T extends HTMLElement> extends ScrollEdges {
  ref: (node: T | null) => void;
  node: T | null;
}
