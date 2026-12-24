import type { BoardLists } from "@hooks/api/queries/board/types";

import type { BoardCustomWidgets } from "../ExploreBoard/types";

export const NO_BOARD_LISTS: BoardLists = { items: [], mobile: [] };

export const NO_CUSTOM_WIDGETS: BoardCustomWidgets = new Map();
