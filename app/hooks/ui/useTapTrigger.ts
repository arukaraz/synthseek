import type { InfoTooltipProps } from "@components/ui/InfoTooltip/types";

import { COARSE_POINTER_QUERY } from "./constants";
import { useMediaQuery } from "./useMediaQuery";

export function useTapTrigger(): NonNullable<InfoTooltipProps["trigger"]> {
  return useMediaQuery(COARSE_POINTER_QUERY) ? "click" : "hover";
}
