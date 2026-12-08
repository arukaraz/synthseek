"use client";

import { EditTagsDialog } from "./EditTagsDialog";
import { FindSongDialog } from "./FindSongDialog";
import type { LocalTrackFlowProps } from "./types";

export function LocalTrackFlow({ request, onClose }: LocalTrackFlowProps) {
  if (request === null) return null;
  if (request.kind === "find") return <FindSongDialog key={request.item.id} item={request.item} onClose={onClose} />;
  return <EditTagsDialog key={request.item.id} item={request.item} onClose={onClose} />;
}
