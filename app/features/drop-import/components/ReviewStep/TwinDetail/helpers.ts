import { formatBytes, formatTrackDuration } from "@utils/formatters";

import { qualityText } from "../../../helpers";
import type { DropImportFile } from "../../../types";
import type { TwinCompareRow } from "../types";

export function twinCompareRows(first: DropImportFile, second: DropImportFile, unknownLabel: string): TwinCompareRow[] {
  const length = (file: DropImportFile): string =>
    file.duration_ms === null || file.duration_ms <= 0 ? unknownLabel : formatTrackDuration(file.duration_ms);
  const size = (file: DropImportFile): string => {
    const bytes = file.facts?.sizeBytes ?? null;
    return bytes === null ? unknownLabel : formatBytes(bytes);
  };
  return [
    {
      key: "quality",
      first: qualityText(first.facts?.quality ?? null, unknownLabel),
      second: qualityText(second.facts?.quality ?? null, unknownLabel),
    },
    { key: "length", first: length(first), second: length(second) },
    { key: "size", first: size(first), second: size(second) },
  ];
}
