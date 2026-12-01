import type { BoardWidgetKey } from "@hooks/api/queries/board/types";
import { trpc } from "@utils/trpc";

import { builtinWidgetInput, warmingRefetch } from "./helpers";

export function useBuiltinWidgetData(builtin: BoardWidgetKey, timeZone: string) {
  return trpc.widgets.data.useQuery(builtinWidgetInput(builtin, timeZone), {
    refetchInterval: warmingRefetch,
    trpc: { context: { skipBatch: true } },
  });
}
