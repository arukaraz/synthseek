import { useCallback, useEffect, useRef, useState } from "react";

import type { UseStarPickingResult } from "./types";
import { useCloseWatcher } from "./useCloseWatcher";

export function useStarPicking(closesOnScroll: boolean): UseStarPickingResult {
  const [open, setOpen] = useState(false);
  const [returnFocus, setReturnFocus] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const show = useCallback(() => setOpen(true), []);
  const close = useCallback((byKeyboard: boolean) => {
    setOpen(false);
    setReturnFocus(byKeyboard);
  }, []);
  const cancel = useCallback(() => close(false), [close]);
  useCloseWatcher(open, cancel);

  useEffect(() => {
    if (open || !returnFocus) return;
    triggerRef.current?.focus({ preventScroll: true });
    setReturnFocus(false);
  }, [open, returnFocus]);

  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) =>
      target instanceof Node && containerRef.current !== null && containerRef.current.contains(target);
    const onOutside = (event: Event) => {
      if (!inside(event.target)) close(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
    };

    document.addEventListener("pointerdown", onOutside, true);
    document.addEventListener("focusin", onOutside);
    window.addEventListener("keydown", onKeyDown, true);
    if (closesOnScroll) window.addEventListener("scroll", onOutside, true);
    return () => {
      document.removeEventListener("pointerdown", onOutside, true);
      document.removeEventListener("focusin", onOutside);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onOutside, true);
    };
  }, [open, close, closesOnScroll]);

  return { open, show, close, containerRef, triggerRef };
}
