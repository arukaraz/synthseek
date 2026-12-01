"use client";

import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { CoverArt } from "../WidgetRow/CoverArt";
import { BLOCK_LIMITS } from "./constants";
import { CoverActionButton } from "./CoverActionButton";
import { itemMeta } from "./helpers";
import {
  blockBody,
  cardDismiss,
  spotlightCopy,
  spotlightGrid,
  spotlightMeta,
  spotlightShade,
  spotlightTile,
  spotlightTitle,
} from "./styles";
import type { WidgetBlockProps } from "./types";

export function SpotlightBlock({ items, size, accent, controls }: WidgetBlockProps) {
  const { t } = useTranslation("discover");

  return (
    <div data-acc={accent} className={blockBody()}>
      <div className={spotlightGrid()}>
        {items.slice(0, BLOCK_LIMITS.spotlight[size]).map((item) => {
          const { onSelect, coverAction, onDiscard } = controls(item);
          const meta = itemMeta(item);
          const discardLabel = t("customWidget.discard.one", { name: item.title });
          return (
            <article key={item.key} className={spotlightTile()}>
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
                  onClick={onDiscard}
                >
                  <X />
                </button>
              ) : null}
              {coverAction ? <CoverActionButton action={coverAction} /> : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
