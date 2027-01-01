import { ContentType } from "@api/__generated__/types";

import type { PresetFit } from "../components/ConfigRequestModal/types";
import type { DirectRequestTarget } from "./types";

export function opensDialogInstead(fit: PresetFit | null, target: DirectRequestTarget): boolean {
  if (fit === null) return false;
  return fit.kind === "blocked" || target.item.type !== ContentType.enum.album;
}

export function needsConfirmation(target: DirectRequestTarget): boolean {
  return target.mode === "artist-tracks" || target.item.type === ContentType.enum.playlist;
}
