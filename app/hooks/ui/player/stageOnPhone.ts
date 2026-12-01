import { STAGE_WIDE_QUERY, TOUCH_SHORT_LANDSCAPE_QUERY } from "@components/Player/constants";

import { actions, getSnapshot } from "./store";

export function onPhoneLayout(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return !window.matchMedia(STAGE_WIDE_QUERY).matches || window.matchMedia(TOUCH_SHORT_LANDSCAPE_QUERY).matches;
}

export function revealStageOnPhone(): void {
  if (getSnapshot().fullscreen || !onPhoneLayout()) return;
  actions.openStage();
}
