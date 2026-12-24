import {
  ArrowDown,
  ArrowUp,
  ChevronsDown,
  ChevronsUp,
  Check,
  LayoutTemplate,
  Minus,
  Monitor,
  PanelBottom,
  PanelTop,
  PictureInPicture2,
  RotateCw,
  Smartphone,
  Tablet,
  X,
  type LucideIcon,
} from "lucide-react";

import type { CompressorParam } from "@hooks/ui/player/types";

import type { PlayerMode, PlayerScrobbleState, QueueMoveTarget, SettingsUnit } from "./types";

export const SCROBBLE_SIGNS: Readonly<Record<PlayerScrobbleState, LucideIcon>> = {
  off: Minus,
  sending: Check,
  retrying: RotateCw,
  failed: X,
};

export const WAVE = {
  LOBES: [
    { amplitude: 1, frequency: 1.5, speed: 1 },
    { amplitude: 0.74, frequency: 2.4, speed: -1.35 },
    { amplitude: 0.52, frequency: 3.3, speed: 1.75 },
  ],
  LOBE_PHASE_STEP: 1.1,
  SAMPLE_STEP_PX: 3,
  ENVELOPE_EXPONENT: 3,
  HEIGHT_SHARE: 0.4,
  LINE_WIDTH_SHARE: 0.055,
  MIN_LINE_WIDTH_PX: 2.4,
  LIMIT_KNEE: 0.86,
  GLOW_SHARE: 0.24,
  PLAYED_ALPHA: 0.34,
  REST_ALPHA: 0.1,
  REST_AMPLITUDE_SHARE: 0.9,
  FADE_SHARE: 0.12,
  MIN_FADE_PX: 6,
  FADE_MIDPOINT_ALPHA: 0.55,
  BASELINE_ALPHA: 0.7,
  BASELINE_LIT_HEIGHT_PX: 2,
  BASELINE_GLOW_PX: 7,
  HEAD_SHARE: 0.075,
  MIN_HEAD_PX: 3.2,
  HEAD_GLOW_PX: 12,
  HOVER_HEAD_SCALE: 1.15,
  DRAG_HEAD_SCALE: 1.45,
  DRAG_GAIN: 1.3,
  ORIGIN_ALPHA: 0.32,
  ORIGIN_DASH_PX: [3, 3],
  TAG_INSET_PX: 2,
  TAG_HOVER_FONT_PX: 11,
  TAG_HOVER_PADDING_PX: 12,
  TAG_HOVER_HEIGHT_PX: 18,
  TAG_DRAG_FONT_PX: 12,
  TAG_DRAG_PADDING_PX: 16,
  TAG_DRAG_HEIGHT_PX: 22,
  TAG_BORDER_ALPHA: 0.4,
  TAG_TEXT_ALPHA: 0.85,
  MAX_PIXEL_RATIO: 2,
} as const;

export const PROGRESS_FOLLOW_MS = 120;

export const ENERGY_ATTACK_MS = 22;

export const ENERGY_RELEASE_MS = 190;

export const PROGRESS_SNAP_FRACTION = 0.25;

export const SETTLE_EPSILON = 0.0005;

export const FRAME_CEILING_MS = 100;

export const SEEK_STEP_SECONDS = 5;

export const SEEK_PAGE_SECONDS = 30;

export const VOLUME_STEP = 0.02;

export const VOLUME_PAGE_STEP = 0.1;

export const PLAYBACK_PROBLEM_ID = "player-playback-problem";

export const RESTART_THRESHOLD_SECONDS = 3;

export const MORE_TOGGLE_SELECTOR = "[data-player-more-toggle]";

export const DEVICES_TOGGLE_SELECTOR = `[data-player-devices-toggle], ${MORE_TOGGLE_SELECTOR}`;

export const SETTINGS_TOGGLE_SELECTOR = `[data-player-settings-toggle], ${MORE_TOGGLE_SELECTOR}`;

export const EQUALIZER_PAGE_STEP_DB = 2;

export const EQUALIZER_SCALE_TICKS_DB: readonly number[] = [12, 6, 0, -6, -12];

export const SETTINGS_SLIDER_PAGE_STEPS = 10;

export const CUSTOM_PRESET_VALUE_PREFIX = "custom:";

export const LOUDNESS_PREAMP_MIN_DB = -15;

export const LOUDNESS_PREAMP_MAX_DB = 15;

export const LOUDNESS_PREAMP_STEP_DB = 1;

export const COMPRESSOR_PARAM_UNITS: Readonly<Record<CompressorParam, SettingsUnit>> = {
  thresholdDb: "db",
  ratio: "ratio",
  attackMs: "ms",
  releaseMs: "ms",
  kneeDb: "db",
};

export const MODES_TOGGLE_SELECTOR = `[data-player-modes-toggle], ${MORE_TOGGLE_SELECTOR}`;

export const QUEUE_TOGGLE_SELECTOR = `[data-player-queue-toggle], ${MORE_TOGGLE_SELECTOR}`;

export const ROOM_TOGGLE_SELECTOR = `[data-player-room-toggle], ${MORE_TOGGLE_SELECTOR}`;

export const ROOM_PANEL_WIDTH_PX = 340;

export const LISTENING_AVATAR_LIMIT = 4;

export const FULLSCREEN_TOGGLE_SELECTOR = "[data-player-fullscreen-toggle]";

export const OPEN_TRACK_SELECTOR = "[data-player-open-track]";

export const SELECTABLE_PLAYER_MODES = ["compact", "mini"] as const;

export const RESTORABLE_PLAYER_MODES: readonly PlayerMode[] = ["normal", "compact"];

export const ALL_PLAYER_MODES: readonly [PlayerMode, PlayerMode, PlayerMode] = ["normal", "compact", "mini"];

export const MODE_ICONS = { compact: PanelTop, mini: PictureInPicture2 } as const;

export const MODE_MENU_ICON = LayoutTemplate;

export const RESTORE_MODE_ICON = PanelBottom;

export const DEVICE_ICONS = { computer: Monitor, phone: Smartphone, tablet: Tablet } as const;

export const PLAYER_HEADER_SLOT_ID = "player-header-slot";

export const PLAYER_MASTHEAD_SLOT_ID = "player-masthead-slot";

export const PLAYER_PROGRESS_SLOT_ID = "player-progress-slot";

export const PLAYER_MODE_ATTRIBUTE = "data-player-mode";

export const HEADER_SLOT_MIN_REM = 40;

export const MINI_WINDOW_WIDTH_PX = 400;

export const MINI_HEADER_HEIGHT_PX = 58;

export const MINI_TRANSPORT_HEIGHT_PX = 56;

export const MINI_PROGRESS_HEIGHT_PX = 38;

export const MINI_CHEVRON_HEIGHT_PX = 26;

export const MINI_EXTRAS_HEIGHT_PX = 44;

export const MINI_LIST_CAPTION_HEIGHT_PX = 30;

export const MINI_LIST_ROW_HEIGHT_PX = 56;

export const MINI_FOOTER_HEIGHT_PX = 60;

export const MINI_LIST_ROWS_AT_OPEN = 3;

export const MINI_COLLAPSED_HEIGHT_PX =
  MINI_HEADER_HEIGHT_PX + MINI_TRANSPORT_HEIGHT_PX + MINI_PROGRESS_HEIGHT_PX + MINI_CHEVRON_HEIGHT_PX;

export const MINI_WINDOW_HEIGHT_PX =
  MINI_COLLAPSED_HEIGHT_PX +
  MINI_LIST_CAPTION_HEIGHT_PX +
  MINI_LIST_ROW_HEIGHT_PX * MINI_LIST_ROWS_AT_OPEN +
  MINI_FOOTER_HEIGHT_PX;

export const APP_TITLE = "Synthseek";

export const MINI_QUEUE_ROUTE = "/library";

export const TRANSPORT_METRICS = {
  bar: {
    side: undefined,
    skip: "transport",
    play: "bar",
    mark: "size-3.5",
    arrow: "size-4",
    face: "size-3.5",
    folds: "@player:grid hidden",
    sides: "inline",
  },
  stage: {
    side: "stage",
    skip: "stage",
    play: "stage",
    mark: "size-4",
    arrow: "size-5",
    face: "size-4.5",
    folds: undefined,
    sides: "inline",
  },
  mini: {
    side: undefined,
    skip: "transport",
    play: "bar",
    mark: "size-3.5",
    arrow: "size-4",
    face: "size-3.5",
    folds: undefined,
    sides: "centred",
  },
  sideways: {
    side: "stage",
    skip: "stage",
    play: "stage",
    mark: "size-4",
    arrow: "size-5",
    face: "size-4.5",
    folds: undefined,
    sides: "spread",
  },
} as const;

export const MIRRORED_ROOT_ATTRIBUTES = ["data-theme", "data-theme-base", "lang"] as const;
export const MINI_THEME_STYLE_ATTRIBUTE = "data-mini-theme";
export const ROOT_FONT_BASE_PX = 16;

export const PANEL_WIDTH_PX = 306;

export const PANEL_ANCHOR_GAP_PX = 10;

export const PANEL_VIEWPORT_MARGIN_PX = 12;

export const HEADER_SLOT_QUERY = `(min-width: ${HEADER_SLOT_MIN_REM}rem)`;

export const STAGE_WIDE_QUERY = "(min-width: 40rem)";

export const STAGE_IMMERSIVE_QUERY = "(min-width: 58rem)";

export const STAGE_CHIPS_STORAGE_KEY = "synthseek.player.stageChips";

export const LYRICS_AUTO_SCROLL_STORAGE_KEY = "synthseek.player.lyricsAutoScroll";

export const LYRIC_RESUME_DELAY_MS = 500;

export const STAGE_IDLE_MS = 3000;

export const IDLE_TRANSITION = { duration: 0.45, ease: [0.32, 0.72, 0, 1] } as const;

export const STAGE_ACTIVITY_EVENTS = ["pointermove", "wheel", "touchstart", "focusin"] as const;

export const STAGE_OVERLAY_SELECTOR = '[role="menu"], [role="dialog"]:not([data-player-stage])';

export const STAGE_CHROME_SELECTOR = "[data-stage-chrome]";

export const SHORT_LANDSCAPE_QUERY = "(orientation: landscape) and (max-height: 31.25rem)";

export const TOUCH_SHORT_LANDSCAPE_QUERY = `${SHORT_LANDSCAPE_QUERY} and (pointer: coarse)`;

export const LYRIC_SCROLL_SPRING = { type: "spring", stiffness: 110, damping: 24, mass: 0.7 } as const;

export const LYRIC_BLUR_DISTANCE = 2;

export const LYRIC_FAR_DISTANCE = 4;

export const QUEUE_WINDOW_KEY = "player-queue";

export const QUEUE_LOOP_WINDOW_KEY = "player-queue-loop";

export const QUEUE_MOVE_TARGETS: readonly QueueMoveTarget[] = ["top", "up", "down", "bottom"];

export const QUEUE_MOVE_SHORTCUTS = "Alt+ArrowUp Alt+ArrowDown Alt+Shift+ArrowUp Alt+Shift+ArrowDown";

export const QUEUE_TRACK_SELECTOR = "[data-queue-track]";

export const QUEUE_MOVE_ICONS = { top: ChevronsUp, up: ArrowUp, down: ArrowDown, bottom: ChevronsDown } as const;

export const LIVE_LOCKED_MENU_ENTRIES: ReadonlySet<string> = new Set([
  "queue",
  "lyrics",
  "radio",
  "rating",
  "shuffle",
  "repeat",
  "devices",
]);

export const LIVE_HIDDEN_MENU_ENTRIES: ReadonlySet<string> = new Set(["upgrade", "scrobbling", "listening"]);
