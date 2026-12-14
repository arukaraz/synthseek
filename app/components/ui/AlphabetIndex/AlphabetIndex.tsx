"use client";

import { useAccessibility } from "@modules/providers/AccessibilityProvider";
import { cn } from "@utils/cn";
import { type PointerEvent, useMemo, useRef, useState } from "react";

import { ALPHABET_INDEX_COLUMNS, ALPHABET_INDEX_HAPTIC_MS } from "./constants";
import { alphabetIndexSlots, slotIndexAt } from "./helpers";
import { alphabetIndexBubble, alphabetIndexLetter, alphabetIndexRoot, alphabetIndexStrip } from "./styles";
import type { AlphabetIndexProps, AlphabetIndexScrub } from "./types";

export function AlphabetIndex({
  entries,
  letters,
  descending = false,
  label,
  letterLabel,
  onSelect,
  className,
}: AlphabetIndexProps) {
  const { mode } = useAccessibility();
  const layout = mode ? "grid" : "rail";
  const slots = useMemo(() => alphabetIndexSlots(entries, letters, descending), [entries, letters, descending]);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const scrubbingRef = useRef(false);
  const lastLetterRef = useRef<string | null>(null);
  const [scrub, setScrub] = useState<AlphabetIndexScrub | null>(null);

  const pick = (event: PointerEvent<HTMLElement>) => {
    const strip = stripRef.current;
    if (!strip) return;
    const slot =
      slots[
        slotIndexAt(
          event.clientX,
          event.clientY,
          strip.getBoundingClientRect(),
          slots.length,
          ALPHABET_INDEX_COLUMNS[layout]
        )
      ];
    if (!slot) return;
    setScrub({ letter: slot.letter, y: event.clientY - event.currentTarget.getBoundingClientRect().top });
    if (lastLetterRef.current === slot.letter) return;
    lastLetterRef.current = slot.letter;
    if (!slot.target) return;
    navigator.vibrate?.(ALPHABET_INDEX_HAPTIC_MS);
    onSelect(slot.target);
  };

  const end = () => {
    scrubbingRef.current = false;
    lastLetterRef.current = null;
    setScrub(null);
  };

  return (
    <nav
      aria-label={label}
      className={cn(alphabetIndexRoot({ layout }), className)}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        scrubbingRef.current = true;
        pick(event);
      }}
      onPointerMove={(event) => {
        if (scrubbingRef.current) pick(event);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    >
      <div ref={stripRef} className={alphabetIndexStrip({ layout })}>
        {slots.map((slot) => {
          const available = entries.some((entry) => entry.letter === slot.letter);
          return (
            <button
              key={slot.letter}
              type="button"
              disabled={!available}
              aria-label={letterLabel(slot.letter)}
              className={alphabetIndexLetter({
                layout,
                state: scrub?.letter === slot.letter ? "active" : available ? "idle" : "empty",
              })}
              onClick={(event) => {
                if (event.detail === 0 && slot.target) onSelect(slot.target);
              }}
            >
              {slot.letter}
            </button>
          );
        })}
      </div>
      {scrub ? (
        <span aria-hidden className={alphabetIndexBubble({ layout })} style={{ top: scrub.y }}>
          {scrub.letter}
        </span>
      ) : null}
    </nav>
  );
}
