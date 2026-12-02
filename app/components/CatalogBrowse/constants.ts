import { RequestStatus } from "@api/__generated__/types";

export const TRACK_COVER_SIZES = "40px";

export const TILE_SIZES = "(max-width: 640px) 40vw, 176px";

export const GRID_TILE_SIZES = "(max-width: 640px) 45vw, (max-width: 1280px) 22vw, 200px";

export const SKELETON_SHELF_TILES = 6;

export const SKELETON_GRID_TILES = 12;

export const REQUESTABLE_AGAIN: readonly RequestStatus[] = [RequestStatus.enum.failed, RequestStatus.enum.cancelled];
