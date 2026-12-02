"use client";

import { FadeScroll } from "@components/FadeScroll";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import { CatalogTile } from "./CatalogTile";
import { albumStateOf } from "./helpers";
import { shelf, shelfHeader, shelfRow, shelfSeeAll, shelfTitle } from "./styles";
import type { CatalogShelfProps } from "./types";

export function CatalogShelf({ title, items, albumStates, eager = false, onSeeAll }: CatalogShelfProps) {
  const { t } = useTranslation("components");
  const headingId = useId();

  if (items.length === 0) return null;

  return (
    <section className={shelf()} aria-labelledby={headingId}>
      <div className={shelfHeader()}>
        <h2 id={headingId} className={shelfTitle()}>
          {title}
        </h2>
        {onSeeAll ? (
          <button type="button" className={shelfSeeAll()} onClick={onSeeAll}>
            {t("catalogBrowse.seeAll")}
          </button>
        ) : null}
      </div>
      <FadeScroll axis="x" arrows>
        <div className={shelfRow()}>
          {items.map((item) => (
            <CatalogTile
              key={item.id}
              item={item}
              albumState={albumStateOf(item, albumStates)}
              eager={eager}
              wide={false}
            />
          ))}
        </div>
      </FadeScroll>
    </section>
  );
}
