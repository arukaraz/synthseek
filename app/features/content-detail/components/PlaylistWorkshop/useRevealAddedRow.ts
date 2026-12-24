"use client";

import { useEffect, useRef, type RefObject } from "react";

import { centerWithin } from "@utils/scroll-within";

import { ROW_ID_ATTR } from "./constants";
import { lastAdded } from "./helpers";

export function useRevealAddedRow(
  ids: readonly string[],
  scroller: RefObject<HTMLElement | null>,
  enabled: boolean
): void {
  const seen = useRef<ReadonlySet<string> | null>(null);

  useEffect(() => {
    const before = seen.current;
    seen.current = new Set(ids);
    const container = scroller.current;
    if (!enabled || before === null || container === null) return;
    const added = lastAdded(before, ids);
    if (added === null) return;
    const row = Array.from(container.querySelectorAll<HTMLElement>(`[${ROW_ID_ATTR}]`)).find(
      (element) => element.getAttribute(ROW_ID_ATTR) === added
    );
    if (row !== undefined) centerWithin(row, container);
  }, [ids, scroller, enabled]);
}
