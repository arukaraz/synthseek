import type { LucideIcon } from "lucide-react";
import type { ReactNode, RefObject } from "react";

import type { LiveStation, LiveStationStatus, SourcePickerRequest } from "@hooks/ui/player";

export type PlayerTone = "primary" | "secondary" | "accent";

export type PlayerRepeat = "off" | "all" | "one";

export type PlayerNoticeTone = "info" | "warning" | "danger";

export interface PlayerNotice {
  text: string;
  tone: PlayerNoticeTone;
}

export type PlayerDeviceKind = "computer" | "phone" | "tablet";

export interface PlayerDevice {
  id: string;
  name: string;
  kind: PlayerDeviceKind;
  active: boolean;
  local: boolean;
  armed: boolean;
  playing: boolean;
}

export interface PlayerReplayGain {
  trackGain: number | null;
  albumGain: number | null;
  trackPeak: number | null;
  albumPeak: number | null;
}

export interface PlayerTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumId: string;
  durationSeconds: number;
  format: string;
  bitrateKbps: number;
  lossless: boolean;
  tone: PlayerTone;
  artworkUrl: string | null;
  replayGain: PlayerReplayGain;
  sources: readonly PlayerSource[];
}

export interface PlayerSource {
  key: string;
  format: string;
  bitrateKbps: number;
}

export interface PlayerSourceOption {
  key: string;
  label: string;
  detail: string;
  local: boolean;
}

export interface SourcePickerDialogProps {
  request: SourcePickerRequest;
}

export interface SourceOptionsProps {
  options: readonly Pick<PlayerSourceOption, "key" | "label" | "detail">[];
  selected: string | null;
  label: string;
  onSelect: (key: string) => void;
}

export interface SourceMarkProps {
  sourceKey: string;
}

export type PlayerScrobbleState = "off" | "sending" | "retrying" | "failed";

export type PlayerScrobbleLock = "private" | "account";

export type PlayerMode = "normal" | "compact" | "mini";

export interface PlayerQueueEntry {
  index: number;
  track: PlayerTrack;
}

export interface PlayerQueue {
  playing: PlayerQueueEntry | null;
  upNext: readonly PlayerQueueEntry[];
  autoplay: readonly PlayerQueueEntry[];
  loop: readonly PlayerQueueEntry[];
}

export interface PlayerLyricsLine {
  start: number | null;
  value: string;
}

export interface PlayerLyrics {
  synced: boolean;
  lines: readonly PlayerLyricsLine[];
}

export type EqualizerPresetId =
  | "flat"
  | "acoustic"
  | "bassBoost"
  | "classical"
  | "electronic"
  | "hipHop"
  | "jazz"
  | "pop"
  | "rock"
  | "trebleBoost"
  | "vocal";

export type EqualizerPresetRef = { kind: "builtIn"; id: EqualizerPresetId } | { kind: "custom"; name: string };

export interface PlayerEqualizer {
  enabled: boolean;
  gainsDb: readonly number[];
  preampDb: number;
  preset: EqualizerPresetRef | null;
  headroomDb: number;
  customPresets: readonly string[];
}

export type CompressorPresetId = "gentle" | "light" | "moderate" | "heavy" | "broadcast" | "loudMaster" | "limiter";

export interface PlayerCompressor {
  enabled: boolean;
  preset: CompressorPresetId | null;
  thresholdDb: number;
  ratio: number;
  attackMs: number;
  releaseMs: number;
  kneeDb: number;
}

export interface PlayerLoudness {
  enabled: boolean;
  preAmpDb: number;
}

export interface PlayerConversion {
  enabled: boolean;
  bitrateKbps: number;
}

export type TransitionMode = "gapless" | "crossfade";

export type TransitionCurve = "equalPower" | "linear";

export interface PlayerTransition {
  mode: TransitionMode;
  seconds: number;
  curve: TransitionCurve;
}

export interface PlayerSignalChain {
  source: PlayerSourceOption | null;
  fileLabel: string;
  transcoding: boolean;
  serverLabel: string;
  equalizerLabel: string;
  equalizerActive: boolean;
}

export type PlayerAttention = "remote" | "warning" | "danger" | "private" | "friends" | "arrival";

export type MoreMenuLayout = "narrow" | "wide" | "stage";

export interface PlayerMoreMenuProps extends PlayerProps {
  layout?: MoreMenuLayout;
  compact?: boolean;
}

export interface PlayerListeningMember {
  userId: string;
  name: string;
  avatarUrl: string | null;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string | null;
  playedAt: Date;
  client: string | null;
  playing: boolean;
}

export interface PlayerListening {
  live: readonly PlayerListeningMember[];
  earlier: readonly PlayerListeningMember[];
  roomOpen: boolean;
  arrival: PlayerListeningMember | null;
}

export type ListeningPlacement = "dock" | "stage";

export interface ListeningAvatarsProps extends PlayerProps {
  placement: ListeningPlacement;
}

export interface ListeningNoticeProps {
  member: PlayerListeningMember;
  onOpen: () => void;
}

export interface ListeningMemberProps {
  member: PlayerListeningMember;
}

export interface PlayerLive {
  station: LiveStation;
  status: LiveStationStatus;
  title: string | null;
  canSkip: boolean;
  formatLabel: string | null;
}

export interface PlayerView {
  live: PlayerLive | null;
  track: PlayerTrack;
  positionSeconds: number;
  scrubSeconds: number | null;
  playing: boolean;
  stopped: boolean;
  loading: boolean;
  failing: boolean;
  shuffle: boolean;
  repeat: PlayerRepeat;
  volume: number;
  muted: boolean;
  devices: readonly PlayerDevice[];
  activeDevice: PlayerDevice;
  chain: PlayerSignalChain;
  sourceOptions: readonly PlayerSourceOption[];
  favorite: boolean;
  rating: number | null;
  chainVisible: boolean;
  devicesOpen: boolean;
  settingsOpen: boolean;
  equalizer: PlayerEqualizer;
  compressor: PlayerCompressor;
  loudness: PlayerLoudness;
  autoplay: boolean;
  conversion: PlayerConversion;
  transition: PlayerTransition;
  lyricsOpen: boolean;
  lyrics: PlayerLyrics | null;
  lyricsLoading: boolean;
  lyricsFailure: string | null;
  scrobble: PlayerScrobbleState;
  scrobbleActionable: boolean;
  scrobbleLock: PlayerScrobbleLock | null;
  privateSession: boolean;
  upgrading: boolean;
  modesOpen: boolean;
  queueOpen: boolean;
  listening: PlayerListening;
  queueEditable: boolean;
  queue: PlayerQueue;
  mode: PlayerMode;
  fullscreen: boolean;
}

export interface PlayerActions {
  togglePlay: () => void;
  stop: () => void;
  clearQueue: () => void;
  next: () => void;
  previous: () => void;
  seekTo: (seconds: number) => void;
  scrubTo: (seconds: number | null) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleDevices: () => void;
  toggleSettings: () => void;
  setEqualizerEnabled: (enabled: boolean) => void;
  setEqualizerBand: (band: number, gainDb: number) => void;
  setEqualizerPreamp: (preampDb: number) => void;
  applyEqualizerPreset: (preset: EqualizerPresetRef) => void;
  saveEqualizerPreset: (name: string) => void;
  deleteEqualizerPreset: (name: string) => void;
  setCompressorEnabled: (enabled: boolean) => void;
  applyCompressorPreset: (preset: CompressorPresetId) => void;
  setCompressorParam: (param: keyof Omit<PlayerCompressor, "enabled" | "preset">, value: number) => void;
  setLoudnessEnabled: (enabled: boolean) => void;
  setLoudnessPreamp: (preAmpDb: number) => void;
  setAutoplayEnabled: (enabled: boolean) => void;
  startRadio: () => void;
  setConversion: (conversion: PlayerConversion) => void;
  setSource: (source: string) => void;
  setTransition: (transition: PlayerTransition) => void;
  toggleModes: () => void;
  toggleQueue: () => void;
  toggleRoom: () => void;
  dismissArrival: () => void;
  selectMode: (mode: PlayerMode) => void;
  jumpTo: (index: number) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (tail: PlayerTrack[]) => void;
  toggleChain: () => void;
  toggleLyrics: () => void;
  openLyrics: () => void;
  toggleScrobbling: () => void;
  endPrivateSession: () => void;
  togglePrivateSession: () => void;
  searchBetterQuality: () => void;
  toggleFullscreen: () => void;
  toggleFavorite: () => void;
  setRating: (rating: number | null) => void;
  handOverTo: (deviceId: string) => void;
  playHere: () => void;
}

export interface PlayerProps {
  view: PlayerView;
  actions: PlayerActions;
}

export interface PlayerBarProps extends PlayerProps {
  placement?: "dock" | "header";
}

export interface PlayerSignalChainProps extends PlayerProps {
  placement?: "dock" | "header";
}

export interface PlayerDeviceBodyProps {
  device: PlayerDevice;
}

export interface PlayerPanelProps extends PlayerProps {
  chain: boolean;
  anchored?: boolean;
  hanging?: boolean;
}

export type PanelEdge = "bar" | "header" | "floating";

export interface PanelAnchorPoint {
  top: number;
  bottom: number;
  left: number;
  below: boolean;
  room: number;
}

export interface PlayerPlacement {
  target: HTMLElement | null;
  masthead: HTMLElement | null;
  progress: HTMLElement | null;
  effective: PlayerMode;
}

export interface PlayerTransportProps extends PlayerProps {
  size: "bar" | "stage" | "mini" | "sideways";
  joined?: boolean;
}

export interface NamedControlProps {
  "aria-label": string;
  title: string;
  "data-button-name"?: string;
  "data-button-name-below"?: "";
}

export interface PlayStopBadgeProps extends PlayerProps {
  size: "bar" | "stage";
  arrow: string;
  face: string;
  folds?: string;
}

export interface PlayerExtraControlsProps extends PlayerProps {
  omitTransport?: boolean;
  onStage?: boolean;
  besideMoreMenu?: boolean;
}

export interface MiniPlayerProps extends PlayerProps {
  placement?: "window" | "stage";
}

export type StageLayout = "immersive" | "wide" | "compact" | "landscape";

export type StageSide = "queue" | "lyrics" | null;

export interface StageClassicProps extends PlayerProps {
  layout: Exclude<StageLayout, "immersive">;
}

export type LyricFollowMode = "always" | "reader" | "off";

export interface LyricFollow {
  lost: boolean;
  returnToLine: () => void;
  scrollerRef: (node: HTMLDivElement | null) => void;
}

export interface LyricFollowOptions {
  activeLine: RefObject<HTMLElement | null>;
  active: number | null;
  reduceMotion: boolean;
  mode: LyricFollowMode;
}

export interface LyricsColumnOptions {
  autoScroll: boolean;
}

export interface LyricsAutoScrollSwitchProps {
  on: boolean;
  onChange: (next: boolean) => void;
}

export interface StagePreferences {
  chipsShown: boolean;
  toggleChips: () => void;
  autoScroll: boolean;
  setAutoScroll: (next: boolean) => void;
}

export interface QueueHeaderProps extends PlayerProps {
  title: ReactNode;
  closeIcon: ReactNode;
}

export type PlayerQueueBodyProps = PlayerProps;

export type QueueMoveTarget = "top" | "up" | "down" | "bottom";

export interface PendingQueueFocus {
  trackId: string;
  fallbackIndex: number;
}

export interface QueueRowPlace {
  position: number;
  total: number;
}

export interface PlayerQueueRowProps {
  entry: PlayerQueueEntry;
  current: boolean;
  editable: boolean;
  removable?: boolean;
  actions: PlayerActions;
  place?: QueueRowPlace;
  onMove?: (target: QueueMoveTarget) => void;
}

export interface QueueRowMenuProps {
  title: string;
  place: QueueRowPlace;
  onMove: (target: QueueMoveTarget) => void;
}

export interface PlaybackProblemProps {
  visible: boolean;
}

export interface LiveProblemProps {
  live: PlayerLive;
  onRetry: () => void;
  visible: boolean;
}

export interface StageLinesProps {
  view: PlayerView;
}

export interface LiveLineProps {
  live: PlayerLive;
  text: string;
  textClassName?: string;
}

export interface SkipButtonProps extends PlayerProps {
  direction: "previous" | "next";
  size?: LockedControlProps["size"];
  className?: string;
  iconClassName?: string;
}

export interface LockedControlProps {
  icon: LucideIcon;
  label: string;
  reason?: "unavailable" | "noLyrics";
  size?: "compact" | "inline" | "transport" | "stage";
  shape?: "round" | "corner";
  className?: string;
  iconClassName?: string;
}

export interface PlayerWaveProps extends PlayerProps {
  size: "bar" | "stage";
}

export interface WaveGradient {
  addColorStop(offset: number, color: string): void;
}

export interface WavePattern {
  setTransform(transform?: DOMMatrix2DInit): void;
}

export type WaveStyle = string | WaveGradient | WavePattern;

export interface WaveCanvas {
  width: number;
  height: number;
  getContext(contextId: "2d"): WaveSurface | null;
}

export interface WaveSurface {
  fillStyle: WaveStyle;
  strokeStyle: WaveStyle;
  shadowColor: string;
  shadowBlur: number;
  globalAlpha: number;
  lineWidth: number;
  font: string;
  textBaseline: string;
  textAlign: string;
  globalCompositeOperation: string;
  save(): void;
  restore(): void;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  clearRect(x: number, y: number, width: number, height: number): void;
  fillRect(x: number, y: number, width: number, height: number): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  arc(x: number, y: number, radius: number, start: number, end: number): void;
  roundRect(x: number, y: number, width: number, height: number, radii: number): void;
  stroke(): void;
  fill(): void;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
  createLinearGradient(x0: number, y0: number, x1: number, y1: number): WaveGradient;
  drawImage(image: WaveCanvas | CanvasImageSource, x: number, y: number, width: number, height: number): void;
  setLineDash(segments: number[]): void;
}

export interface WaveColors {
  lobes: readonly string[];
  primary: string;
  foreground: string;
  surface: string;
  primaryForeground: string;
  mono: string;
}

export interface WaveSnapshot {
  phase: number;
  progress: number;
  origin: number | null;
  hover: number | null;
  dragging: boolean;
  playing: boolean;
  loading: boolean;
  live: boolean;
  label: string;
}

export interface WavePaint extends WaveSnapshot {
  width: number;
  height: number;
  ratio: number;
  time: number;
  energy: number;
  colors: WaveColors;
}

export interface PlayerVolumeProps extends PlayerProps {
  size: "bar" | "stage" | "drawer";
}

export type StageDrawerName = "info" | "actions" | "volume";

export interface StageControllerProps extends PlayerProps {
  drawer: StageDrawerName | null;
  onToggle: (drawer: StageDrawerName) => void;
}

export interface StageDrawerProps {
  open: boolean;
  children: ReactNode;
}

export interface MoreAttentionLabel {
  attention: PlayerAttention | null;
  name: string;
}

export type StageActionsProps = PlayerProps;

export interface PlayGlyphProps {
  view: PlayerView;
  spin: string;
  face: string;
}

export interface StageChipsProps {
  view: PlayerView;
  align?: "start" | "center";
}

export interface PlayerEqualizerBandProps {
  hz: number;
  gainDb: number;
  disabled: boolean;
  onChange: (gainDb: number) => void;
}

export type SettingsUnit = "db" | "ms" | "ratio" | "s";

export interface PlayerSettingsSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: SettingsUnit;
  disabled?: boolean;
  onChange: (value: number) => void;
  onCommit?: (value: number) => void;
}

export type PlayerSettingsSectionProps = PlayerProps;

export type PlayerSettingsView = Pick<
  PlayerView,
  "equalizer" | "compressor" | "loudness" | "autoplay" | "conversion" | "transition"
>;

export type PlayerSettingsActions = Pick<
  PlayerActions,
  | "setEqualizerEnabled"
  | "setEqualizerBand"
  | "setEqualizerPreamp"
  | "applyEqualizerPreset"
  | "saveEqualizerPreset"
  | "deleteEqualizerPreset"
  | "setCompressorEnabled"
  | "applyCompressorPreset"
  | "setCompressorParam"
  | "setLoudnessEnabled"
  | "setLoudnessPreamp"
  | "setAutoplayEnabled"
  | "setConversion"
  | "setTransition"
>;

export interface PlayerSettingsControlProps {
  view: PlayerSettingsView;
  actions: PlayerSettingsActions;
}

export interface PlayerTrackButtonProps extends PlayerProps {
  size?: "compact" | "stage";
  className?: string;
}

export interface StageRatingProps extends PlayerProps {
  align?: "start" | "center";
}

export interface MenuRatingProps {
  title: string;
  label: string;
  rating: number | null;
  onRate: (rating: number | null) => void;
}

export interface PlayerScrobbleProps {
  state: PlayerScrobbleState;
  actionable: boolean;
  lock: PlayerScrobbleLock | null;
  size: "bar" | "stage";
  onToggle: () => void;
}

export interface PrivateSessionStatusProps {
  active: boolean;
  size: "bar" | "stage";
  onEnd: () => void;
}

export interface LyricsToggleProps extends PlayerProps {
  pressed: boolean;
}

export interface PlayerMastheadProps extends PlayerProps {
  open?: { label: string; onSelect: () => void };
  trailing?: ReactNode;
}

export interface LyricsFold {
  folded: boolean;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onToggle: () => void;
}

export interface PlayerLyricsProps extends PlayerProps {
  column?: LyricsColumnOptions;
  fold?: LyricsFold;
}

export interface PlayerCoverProps {
  initials: string;
  tone: PlayerTone;
  size:
    | "row"
    | "card"
    | "bar"
    | "masthead"
    | "stage"
    | "fluid"
    | "sideways"
    | "immersive"
    | "immersiveSide"
    | "immersiveIdle";
  artworkUrl?: string | null;
}

export type MoreMenuTone = "muted" | "on" | "remote" | "friends" | PlayerScrobbleState;

export interface MoreMenuState {
  text: string;
  tone: MoreMenuTone;
}

interface MoreMenuEntryBase {
  key: string;
  icon: LucideIcon;
  label: string;
  state?: MoreMenuState;
  disabled?: boolean;
}

export type MoreMenuEntry =
  | (MoreMenuEntryBase & { kind: "action"; keepOpen: boolean; onSelect: () => void })
  | (MoreMenuEntryBase & { kind: "toggle"; checked: boolean; onToggle: () => void })
  | (MoreMenuEntryBase & {
      kind: "rating";
      title: string;
      rating: number | null;
      onRate: (rating: number | null) => void;
    });

export interface MoreMenuGroup {
  key: string;
  label: string | null;
  entries: MoreMenuEntry[];
}

export interface PlayerMoreSheetProps {
  title: string;
  groups: MoreMenuGroup[];
  onClose: () => void;
}
