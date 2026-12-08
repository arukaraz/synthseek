import { statusChip } from "@features/drop-import/styles";

import { originLabel } from "../helpers";
import type { OriginChipProps } from "../types";

export function OriginChip({ source }: OriginChipProps) {
  return <span className={statusChip({ tone: "neutral" })}>{originLabel(source)}</span>;
}
