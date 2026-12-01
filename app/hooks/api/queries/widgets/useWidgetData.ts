import { trpc } from "@utils/trpc";

import { savedWidgetInput, warmingRefetch } from "./helpers";
import type { WidgetDocument } from "./types";

export function useWidgetData(widget: Pick<WidgetDocument, "id" | "query">, timeZone: string, enabled = true) {
  return trpc.widgets.data.useQuery(savedWidgetInput(widget.id, timeZone), {
    enabled,
    refetchInterval: warmingRefetch,
    trpc: { context: { skipBatch: widget.query.type === "feed" } },
  });
}
