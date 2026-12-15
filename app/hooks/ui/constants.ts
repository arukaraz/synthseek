export const INFINITE_SCROLL_ROOT_MARGIN = "200px";

export const DRAFT_DEBOUNCE_MS = 300;

export const RENDER_WINDOW_STEP = 40;

export const CLIENT_PAGINATION = {
  THRESHOLD: 15,
  PAGE_SIZE: 10,
  SIZE_OPTIONS: [10, 25, 50] as const,
} as const;

export const SCROLL_EDGE_TOLERANCE_PX = 4;

export const TABBABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const PHONE_QUERY = "(max-width: 639px)";

export const INSTALLED_APP_QUERY = "(display-mode: standalone)";

export const COARSE_POINTER_QUERY = "(pointer: coarse)";

export const EXIT_HINT_MS = 2000;

export const EXIT_HINT_TOAST_ID = "back-exit-hint";

export const DESKTOP_AUTOFOCUS_QUERY = "(min-width: 640px) and (hover: hover) and (pointer: fine)";

export const COUNTDOWN_TICK_MS = 1000;

export const CLAMP_OVERFLOW_TOLERANCE_PX = 1;

export const LONG_PRESS_MS = 450;

export const LONG_PRESS_SLOP_PX = 10;

export const LONG_PRESS_CLICK_GRACE_MS = 350;

export const LONG_PRESS_IGNORED_SELECTOR = "button, a, input, select, textarea, [role=menuitem]";

export const ROW_PRIMARY_ATTRIBUTE = "data-row-primary";

export const SHEET_DRAG = {
  AXIS_LOCK_PX: 6,
  DISMISS_DISTANCE_PX: 120,
  DISMISS_FRACTION: 0.25,
  DISMISS_VELOCITY_PX_PER_MS: 0.5,
  SETTLE_MS: 220,
} as const;
