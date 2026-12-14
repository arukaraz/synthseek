"use client";

import { NameTip } from "@components/ui/NameTip";
import { Search, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { discographySearchButton, discographySearchField, discographySearchInput } from "../../styles";
import type { DiscographySearchProps } from "./types";

export function DiscographySearch({ open, query, onOpen, onQueryChange, onClose, children }: DiscographySearchProps) {
  const { t } = useTranslation("contentDetail");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const toggleLabel = open ? t("discography.search.close") : t("discography.search.open");

  return (
    <>
      {open ? (
        <label className={discographySearchField()}>
          <Search className="size-4 shrink-0" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            data-escape-reverts=""
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") onClose();
            }}
            placeholder={t("discography.search.placeholder")}
            aria-label={t("discography.search.label")}
            data-cy="discography-search-input"
            className={discographySearchInput()}
          />
        </label>
      ) : null}
      {children}
      <NameTip label={toggleLabel}>
        <button
          type="button"
          className={discographySearchButton()}
          onClick={open ? onClose : onOpen}
          aria-label={toggleLabel}
          aria-expanded={open}
          data-cy="discography-search-toggle"
        >
          {open ? <X className="size-4" /> : <Search className="size-4" />}
        </button>
      </NameTip>
    </>
  );
}
