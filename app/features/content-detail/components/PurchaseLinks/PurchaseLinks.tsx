"use client";

import { ChevronRight, ExternalLink, FileUp, Globe, Search } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  purchaseAfterBuy,
  purchaseAfterBuyHint,
  purchaseAfterBuyText,
  purchaseAfterBuyTitle,
  purchaseCaption,
  purchaseList,
  purchaseMark,
  purchaseName,
  purchaseOrderLink,
  purchaseOrderNote,
  purchaseRoot,
  purchaseRow,
  purchaseRowIcon,
  purchaseRowText,
} from "../../styles";
import { leadsWithBandcamp, linkCaption, linkName, storeMark } from "./helpers";
import type { PurchaseLinksProps } from "./types";

export function PurchaseLinks({ links, noteId, explained, onToggleExplained, onImport }: PurchaseLinksProps) {
  const { t } = useTranslation("contentDetail");
  const highlighted = leadsWithBandcamp(links);

  return (
    <div className={purchaseRoot()}>
      <ul className={purchaseList()}>
        {links.map((link, index) => {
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

      {explained ? (
        <p id={noteId} className={purchaseOrderNote()}>
          {t("purchase.order")}
        </p>
      ) : (
        <button type="button" className={purchaseOrderLink()} onClick={onToggleExplained}>
          {t("purchase.whyOrder")}
        </button>
      )}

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
