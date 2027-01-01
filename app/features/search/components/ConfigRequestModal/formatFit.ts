import { RequestFormat, RequestMatchingMode } from "@api/__generated__/types";

import { formatLabel, offeredSources, sentFormat } from "./helpers";
import type {
  AcquisitionSelection,
  DownloadSourceKey,
  DownloadSourcesAvailability,
  FormatFit,
  PresetFit,
  RequestPreset,
  RequestSelection,
} from "./types";

function canDeliver(
  availability: DownloadSourcesAvailability,
  source: DownloadSourceKey,
  format: RequestFormat
): boolean {
  return availability[source].onlyFormats?.includes(format) ?? true;
}

function chosenSources(selection: AcquisitionSelection, offered: DownloadSourceKey[]): DownloadSourceKey[] {
  if (selection.mode === "lidarr") return [];
  if (selection.mode === "auto") return offered;
  const picked = selection.order.filter((key) => selection.active.includes(key) && offered.includes(key));
  return picked.length > 0 ? picked : offered;
}

export function offersLossless(
  selection: AcquisitionSelection,
  offered: DownloadSourceKey[],
  availability: DownloadSourcesAvailability | undefined
): boolean {
  if (selection.mode === "lidarr") return false;
  if (availability === undefined) return true;
  const sources = chosenSources(selection, offered);
  return sources.length === 0 || sources.some((key) => canDeliver(availability, key, RequestFormat.enum.flac));
}

export function formatFitOf(
  selection: RequestSelection,
  offered: DownloadSourceKey[],
  availability: DownloadSourcesAvailability | undefined
): FormatFit | null {
  if (availability === undefined) return null;
  const sources = chosenSources(selection.acquisition, offered);
  const requested = sentFormat(selection);
  const unable = sources.filter((key) => !canDeliver(availability, key, requested));
  if (unable.length === 0) return null;

  const fit = { sources: unable, format: formatLabel(requested) };
  const nobodyCan = unable.length === sources.length;
  if (selection.formatMatching === RequestMatchingMode.enum.strict) {
    return { ...fit, kind: nobodyCan ? "blocked" : "skipped" };
  }
  const native = availability[unable[0]].onlyFormats?.[0];
  return nobodyCan && native !== undefined ? { ...fit, kind: "native", native: formatLabel(native) } : null;
}

export function presetFitOf(
  preset: RequestPreset | null | undefined,
  availability: DownloadSourcesAvailability | undefined
): PresetFit | null {
  if (!preset || !availability || preset.format.matching !== RequestMatchingMode.enum.strict) return null;
  const enabled = offeredSources(availability, true);
  const own = enabled.filter((key) => preset.sourceChain?.includes(key));
  const chain = own.length > 0 ? own : enabled;
  const nobodyCan = (keys: DownloadSourceKey[]) =>
    keys.length > 0 && keys.every((key) => !canDeliver(availability, key, preset.format.value));
  const format = formatLabel(preset.format.value);

  if (nobodyCan(chain)) return { kind: "blocked", sources: chain, format };
  const forSongs = chain.filter((key) => availability[key].allowsSingleTracks);
  return nobodyCan(forSongs) ? { kind: "songs", sources: forSongs, format } : null;
}
