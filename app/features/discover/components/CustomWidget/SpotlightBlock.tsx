"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, UserRoundX } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useMotionReduced } from "@hooks/ui/useMotionReduced";

import { CoverArt } from "../WidgetRow/CoverArt";
import { BLOCK_LIMITS, SWAP_VARIANTS, SWAP_VARIANTS_REDUCED } from "./constants";
import { CoverActionButton } from "./CoverActionButton";
import { changedSlotCount, itemMeta, stableSlots } from "./helpers";
import {
  blockBody,
  cardDismiss,
  spotlightCopy,
  spotlightGrid,
  spotlightLoading,
  spotlightMeta,
  spotlightShade,
  spotlightSlot,
  spotlightTile,
  spotlightTitle,
} from "./styles";
import type { WidgetBlockProps } from "./types";

export function SpotlightBlock({ items, size, accent, controls }: WidgetBlockProps) {
  const { t } = useTranslation("discover");
  const variants = useMotionReduced() ? SWAP_VARIANTS_REDUCED : SWAP_VARIANTS;
  const ranked = items.slice(0, BLOCK_LIMITS.spotlight[size]);
  const [previous, setPrevious] = useState(() => ranked.map((item) => item.key));
  const shown = stableSlots(previous, ranked);
  const keys = shown.map((item) => item.key);
  const [staggered, setStaggered] = useState(false);
  if (keys.join("\n") !== previous.join("\n")) {
    setPrevious(keys);
    setStaggered(changedSlotCount(previous, keys) > 1);
  }

  return (
    <div data-acc={accent} className={blockBody()}>
      <div className={spotlightGrid()}>
        {shown.map((item, index) => {
          const { onSelect, coverAction, onDiscard, discarding = false } = controls(item);
          const meta = itemMeta(item);
          const discardLabel = t("customWidget.discard.one", { name: item.title });
          return (
            <div key={index} className={spotlightSlot()}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={item.key}
                  className={spotlightTile()}
                  aria-busy={discarding}
                  variants={variants}
                  custom={staggered ? index : 0}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <CoverArt src={item.cover} seed={item.key} sizes="280px" />
                  <span className={spotlightShade()} aria-hidden />
                  <div className={spotlightCopy()}>
                    {onSelect ? (
                      <button type="button" className={spotlightTitle({ interactive: true })} onClick={onSelect}>
                        {item.title}
                      </button>
                    ) : (
                      <span className={spotlightTitle()}>{item.title}</span>
                    )}
                    {meta ? <span className={spotlightMeta()}>{meta}</span> : null}
                  </div>
                  {onDiscard ? (
                    <button
                      type="button"
                      className={cardDismiss()}
                      aria-label={discardLabel}
                      title={discardLabel}
                      disabled={discarding}
                      onClick={onDiscard}
                    >
                      <UserRoundX />
                    </button>
                  ) : null}
                  {coverAction ? <CoverActionButton action={coverAction} /> : null}
                  {discarding ? (
                    <div role="status" aria-label={t("customWidget.discard.finding")} className={spotlightLoading()}>
                      <Loader2 aria-hidden="true" />
                    </div>
                  ) : null}
                </motion.article>
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
