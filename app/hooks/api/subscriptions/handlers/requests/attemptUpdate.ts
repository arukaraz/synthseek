import type { AttemptUpdatePayload } from "@api/__generated__/types";
import type { trpc } from "@utils/trpc";

type Utils = ReturnType<typeof trpc.useUtils>;

export function handleAttemptUpdate(event: AttemptUpdatePayload, utils: Utils): void {
  const track = { trackId: event.trackRequestId };
  void utils.requests.getTrackAttempts.invalidate(track);
  void utils.requests.getTrackFile.invalidate(track);
}
