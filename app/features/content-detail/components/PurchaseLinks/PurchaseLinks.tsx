"use client";

import { ChevronRight, ExternalLink, FileUp, Globe, Search } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  bioToggle,
  purchaseAfterBuy,
  purchaseAfterBuyHint,
  purchaseAfterBuyText,
  purchaseAfterBuyTitle,
  purchaseCaption,
  purchaseList,
  purchaseMark,
  purchaseName,
  purchaseRoot,
  purchaseRow,
  purchaseRowIcon,
  purchaseRowText,
} from "../../styles";
import { collapsedLinks, leadsWithBandcamp, linkCaption, linkName, storeMark } from "./helpers";
import type { PurchaseLinksProps } from "./types";

export function PurchaseLinks({ links, onImport, collapsedLimit }: PurchaseLinksProps) {
  const { t } = useTranslation("contentDetail");
  const [expanded, setExpanded] = useState(false);
  const highlighted = leadsWithBandcamp(links);
  const collapsed = collapsedLimit === undefined ? links : collapsedLinks(links, collapsedLimit);
  const visibleLinks = expanded ? links : collapsed;
  const hiddenCount = links.length - collapsed.length;

  return (
    <div className={purchaseRoot()}>
      <div>
        <ul className={purchaseList()}>
          {visibleLinks.map((link, index) => {
            const mark = storeMark(link);
            const isSearch = link.kind === "search";
            const RowIcon = isSearch ? Search : ExternalLink;
            return (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={purchaseRow({ first: highlighted && index === 0 })}
                >
                  <span aria-hidden className={purchaseMark()}>
                    {mark ?? <Globe className="size-4" />}
                  </span>
                  <span className={purchaseRowText()}>
                    <span className={purchaseName({ search: isSearch })}>{linkName(link)}</span>
                    <span className={purchaseCaption()}>{linkCaption(link)}</span>
                  </span>
                  <RowIcon aria-hidden className={purchaseRowIcon()} />
                </a>
              </li>
            );
          })}
        </ul>
        {hiddenCount > 0 ? (
          <button
            type="button"
            className={bioToggle()}
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? t("details.showLess") : t("details.showMore", { count: hiddenCount })}
          </button>
        ) : null}
      </div>

      {onImport ? (
        <button type="button" className={purchaseAfterBuy()} onClick={onImport}>
          <FileUp aria-hidden className={purchaseRowIcon()} />
          <span className={purchaseAfterBuyText()}>
            <span className={purchaseAfterBuyTitle()}>{t("purchase.bought")}</span>
            <span className={purchaseAfterBuyHint()}>{t("purchase.boughtHint")}</span>
          </span>
          <ChevronRight aria-hidden className={purchaseRowIcon()} />
        </button>
      ) : null}
    </div>
  );
}
