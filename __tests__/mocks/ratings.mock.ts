import { vi } from "vitest";

export const rateTrack = vi.fn();

export const useSetTrackRating = () => ({ mutate: rateTrack });

export const useShownRating = (_trackId: string | null, stored: number | null) => stored;
