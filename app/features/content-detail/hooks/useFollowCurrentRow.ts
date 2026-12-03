"use client";

import { useEffect, useRef, type RefObject } from "react";

import { centerWithin } from "@utils/scroll-within";

import { CURRENT_ROW_ATTR, DRAGGING_ROW_ATTR } from "../components/PlaylistWorkshop/constants";

export function useFollowCurrentRow(currentId: string | null): RefObject<HTMLDivElement | null> {
  const scroller = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = scroller.current;
    if (currentId === null || container === null) return;
    if (container.querySelector(`[${DRAGGING_ROW_ATTR}]`) !== null) return;
    const row = container.querySelector<HTMLElement>(`[${CURRENT_ROW_ATTR}]`);
    if (row !== null) centerWithin(row, container);
  }, [currentId]);

  return scroller;
}
