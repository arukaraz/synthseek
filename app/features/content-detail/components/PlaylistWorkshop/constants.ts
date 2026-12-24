import { ContentType } from "@api/__generated__/types";

export const MANUAL_SEARCH_TYPES = [ContentType.enum.track];

export const WORKSHOP_KEY_COMMIT_MS = 600;

export const WORKSHOP_NAME_SAVE_MS = 600;

export const WORKSHOP_COLUMNS_QUERY = "(min-width: 1280px)";

export const WORKSHOP_DETAILS_TAB = "details";

export const MANUAL_SEARCH_LIMIT = 6;

export const PREVIEW_DEBOUNCE_MS = 500;

export const NEW_PLAYLIST_SLOT_ID = "slot-1";

export const NEW_PLAYLIST_TYPES = ["manual", "smart"] as const;

export const JSPF_EXTENSION = "jspf";

export const WORKSHOP_TABS_LAYOUT_ID = "playlist-workshop-tabs";

export const CURRENT_ROW_ATTR = "data-current-row";

export const DRAGGING_ROW_ATTR = "data-dragging-row";

export const ROW_ID_ATTR = "data-row-id";
