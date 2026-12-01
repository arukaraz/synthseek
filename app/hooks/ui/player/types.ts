import type { AppRouter, PlayerCommandPayload } from "@api/__generated__/types";
import type {
  PlayerDeviceKind,
  PlayerListeningMember,
  PlayerMode,
  PlayerRepeat,
  PlayerTrack,
  PlayerTransition,
  TransitionCurve,
} from "@components/Player";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";

export interface TrackAnnouncementSubject {
  id: string;
  title: string;
  artist: string;
  playing: boolean;
}

export type ListeningConnectionStatus = inferRouterOutputs<AppRouter>["playback"]["scrobble"]["connections"][number];

export type ListeningNowRow = inferRouterOutputs<AppRouter>["playback"]["listeningNow"][number];

export interface ListeningRoom {
  live: readonly PlayerListeningMember[];
  earlier: readonly PlayerListeningMember[];
  arrival: PlayerListeningMember | null;
  dismissArrival: () => void;
}

export type TrackSilence = inferRouterOutputs<AppRouter>["playback"]["trackSilence"][number];

export type PlayerSettingsReport = NonNullable<inferRouterInputs<AppRouter>["playback"]["heartbeat"]["settings"]>;

export type SettingsCommandPayload = Extract<PlayerCommandPayload, { command: "applySettings" }>;

export type ViewCommandPayload = Extract<PlayerCommandPayload, { command: "showView" }>;

export type PlayerDockState = "hidden" | "bar" | "chain";

export interface NowPlayingTrack {
  trackId: string;
  playing: boolean;
}

export interface ResumePoint {
  track: PlayerTrack;
  index: number;
  total: number;
  positionSeconds: number;
  playing: boolean;
}

export interface ResumeControls {
  point: ResumePoint | null;
  toggle: () => void;
}

export interface RemotePlayback {
  deviceId: string;
  confirmed: boolean;
  deviceName: string;
  playing: boolean;
  track: PlayerTrack | null;
  positionSeconds: number;
  shuffle: boolean;
  repeat: PlayerRepeat;
  volume: number;
  muted: boolean;
  transcoding: boolean;
  updatedAt: number;
}

export interface PlayerSessionState {
  queue: readonly PlayerTrack[];
  index: number;
  playing: boolean;
  loading: boolean;
  positionSeconds: number;
  durationSeconds: number;
  scrubSeconds: number | null;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  shuffleOrder: readonly number[];
  repeat: PlayerRepeat;
  transcoding: boolean;
  armed: boolean;
  remote: RemotePlayback | null;
  offsetSeconds: number;
  chainVisible: boolean;
  devicesOpen: boolean;
  settingsOpen: boolean;
  autoplay: boolean;
  autoplayIds: ReadonlySet<string>;
  equalizer: EqualizerSettings;
  equalizerPresets: readonly EqualizerCustomPreset[];
  compressor: CompressorSettings;
  conversion: ConversionSettings;
  transition: PlayerTransition;
  modesOpen: boolean;
  queueOpen: boolean;
  roomOpen: boolean;
  mode: PlayerMode;
  lyricsOpen: boolean;
  fullscreen: boolean;
  consecutiveFailures: number;
  started: boolean;
  halt: PlayerHalt | null;
  sourceChoice: SourceChoice | null;
  failedSources: FailedSources | null;
  live: LiveSession | null;
}

export interface LiveStation {
  id: string;
  name: string;
  codec: string | null;
  bitrateKbps: number | null;
  tags: readonly string[];
  country: string | null;
  homepageUrl: string | null;
}

export type LiveStationStatus = "connecting" | "playing" | "stopped" | "failed";

export interface LiveSession {
  stations: readonly LiveStation[];
  index: number;
  status: LiveStationStatus;
  title: string | null;
}

export interface LiveStationSnapshot {
  stationId: string;
  status: LiveStationStatus;
}

export interface LiveEngineCallbacks {
  onPlaying: () => void;
  onPaused: () => void;
  onFailure: () => void;
}

export interface LiveSessionHandlers {
  play: () => void;
  pause: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
}

export interface LiveHost {
  read: () => PlayerSessionState;
  write: (patch: Partial<PlayerSessionState>) => void;
  prepare: () => void;
  handlers: () => LiveSessionHandlers;
}

export interface LiveControls {
  play: (stations: readonly LiveStation[], index: number) => void;
  toggle: () => void;
  stop: () => void;
  move: (step: 1 | -1) => void;
  setTitle: (stationId: string, title: string | null) => void;
  forget: (stationId: string) => void;
  end: () => void;
  release: () => void;
}

export type PlayerHalt = "stopped" | "queueEnd";

export interface SourceChoice {
  trackId: string;
  source: string;
}

export interface FailedSources {
  trackId: string;
  sources: readonly string[];
}

export interface SourceCount {
  key: string;
  count: number;
}

export interface SourcePick {
  source: string;
  fillFromNext: boolean;
}

export interface SourcePickerRequest {
  id: number;
  counts: readonly SourceCount[];
  total: number;
}

export interface EqualizerSettings {
  enabled: boolean;
  gainsDb: readonly number[];
  preampDb: number;
}

export interface EqualizerCustomPreset {
  name: string;
  gainsDb: readonly number[];
}

export interface CompressorParams {
  thresholdDb: number;
  ratio: number;
  attackMs: number;
  releaseMs: number;
  kneeDb: number;
}

export interface CompressorSettings extends CompressorParams {
  enabled: boolean;
}

export type CompressorParam = keyof CompressorParams;

export interface ConversionSettings {
  enabled: boolean;
  bitrateKbps: number;
}

export interface StreamConversion {
  format: string;
  bitrateKbps: number;
}

export interface EngineCallbacks {
  onProgress: (positionSeconds: number, durationSeconds: number) => void;
  onEnded: () => void;
  onHandoff: (url: string) => void;
  onPlayingChange: (playing: boolean) => void;
  onLoadingChange: (loading: boolean) => void;
  onFailure: (reason: PlayerFailureReason, detail: EngineFailureDetail) => void;
  onUpcomingRefused: (stage: PlayerUpcomingStage, detail: EngineFailureDetail) => void;
}

type ReportDiagnosticsInput = inferRouterInputs<AppRouter>["playback"]["reportDiagnostics"];

export type PlayerDiagnosticEvent = ReportDiagnosticsInput["events"][number];

export type PlayerEngineName = Extract<PlayerDiagnosticEvent, { kind: "failure" }>["engine"];

export type PlayerFailureReason = Extract<PlayerDiagnosticEvent, { kind: "failure" }>["reason"];

export type PlayerUpcomingStage = Extract<PlayerDiagnosticEvent, { kind: "upcomingRefused" }>["stage"];

export type PlayerDiagnosticHelper = Extract<PlayerDiagnosticEvent, { kind: "helperFailed" }>["helper"];

export type RecordedDiagnostic = PlayerDiagnosticEvent extends infer Event
  ? Event extends PlayerDiagnosticEvent
    ? Omit<Event, "ageMs"> & { at: number }
    : never
  : never;

export type DiagnosticsSink = (event: RecordedDiagnostic) => void;

export type FailureOutcome = Extract<PlayerDiagnosticEvent, { kind: "failure" }>["outcome"];

export type SkipDirection = Extract<PlayerDiagnosticEvent, { kind: "userSkip" }>["direction"];

export interface EngineFailureDetail {
  engine: PlayerEngineName;
  cause: string;
}

export interface FailureAt {
  track: PlayerTrack;
  positionSeconds: number;
  reason: PlayerFailureReason;
  detail: EngineFailureDetail;
}

export interface PrimePlan {
  url: string;
  gainFactor: number;
  fadeSeconds: number;
  curve: TransitionCurve;
  leaveAtSeconds: number | null;
  enterAtSeconds: number;
}

export interface SkipFade {
  seconds: number;
  curve: TransitionCurve;
  gainFactor: number;
}

export type FadeDirection = "in" | "out";

export interface SessionSnapshot {
  trackIds: string[];
  autoplayTrackIds: string[];
  currentTrackId: string | null;
  positionMs: number;
  playOrder: string[] | null;
}

export interface ListenProgress {
  trackId: string;
  startedAt: number;
  listenedSeconds: number;
  lastPositionSeconds: number;
  recorded: boolean;
}

export interface KnownDevice {
  id: string;
  name: string;
  kind: PlayerDeviceKind;
  armed: boolean;
  playing: boolean;
  trackTitle: string | null;
}

export interface PcmVoiceKey {
  readonly voice: number;
}

export type DeckKey = HTMLAudioElement | PcmVoiceKey;

export interface AudioDeck {
  source: MediaElementAudioSourceNode | null;
  gain: GainNode;
}

export interface AudioBus {
  context: AudioContext;
  gain: GainNode;
}

export interface GaplessInfo {
  delaySamples: number;
  paddingSamples: number;
  frames: number;
  samplesPerFrame: number;
}

export interface PcmTrim {
  startSeconds: number;
  durationSeconds: number;
}

export interface PcmTransport {
  ranged: boolean;
  totalBytes: number | null;
}

export interface PcmBuffer {
  buffer: AudioBuffer;
  timestamp: number;
  duration: number;
}

export interface PcmSource {
  durationSeconds: number | null;
  sampleRate: number;
  trimStartSeconds: number;
  buffers: (fromSeconds: number, targetRate: number) => AsyncGenerator<PcmBuffer, void, unknown>;
  dispose: () => void;
}

export interface ResamplerState {
  sourceRate: number;
  targetRate: number;
  channels: number;
  nextOutput: number;
  inputFrames: number;
  previous: number[] | null;
}

export interface BufferClip {
  startSeconds: number;
  offsetSeconds: number;
  playSeconds: number;
}

export interface EngineBackend {
  canPlayMime: (mimeType: string) => boolean;
  connectEngine: (next: EngineCallbacks) => void;
  loadAndPlay: (url: string, volume: number, muted: boolean, startSeconds?: number) => number;
  crossfadeTo: (url: string, fade: SkipFade, volume: number, muted: boolean, startSeconds?: number) => number;
  loadAt: (url: string, seconds: number, volume: number, muted: boolean) => void;
  prime: (plan: PrimePlan) => void;
  cancelPrime: () => void;
  primedUrl: () => string | null;
  setActiveTrackGain: (factor: number) => void;
  resume: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  applyVolume: (volume: number, muted: boolean) => void;
  stop: () => void;
}

export interface AudioGraph {
  context: AudioContext;
  analyser: AnalyserNode;
  gain: GainNode;
  preamp: GainNode;
  filters: readonly BiquadFilterNode[];
  compressor: DynamicsCompressorNode;
  compressorEngaged: boolean;
  decks: Map<DeckKey, AudioDeck>;
}

export interface AudioOutput {
  volume: number;
  muted: boolean;
  headroom: number;
}

export type LoudnessMode = "track" | "album";

export interface LoudnessPreferences {
  enabled: boolean;
  preAmpDb: number;
}

export interface PlaybackStartOptions {
  revealStage: boolean;
}

export interface QueueAddOutcome {
  added: number;
  skipped: number;
  full: boolean;
}

export type RemoteCommand =
  | "play"
  | "pause"
  | "stop"
  | "next"
  | "previous"
  | "seek"
  | "toggleShuffle"
  | "cycleRepeat"
  | "toggleMute"
  | "setVolume";
