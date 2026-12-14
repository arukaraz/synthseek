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
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    onClose();
    toggleRef.current?.focus();
  };

  const toggleLabel = open ? t("discography.search.close") : t("discography.search.open");

  return (
    <>
      {children}
      <label className={discographySearchField({ open })} inert={!open}>
        <Search className="size-4 shrink-0" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          data-escape-reverts=""
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
          placeholder={t("discography.search.placeholder")}
          aria-label={t("discography.search.label")}
          data-cy="discography-search-input"
          className={discographySearchInput()}
        />
      </label>
      <NameTip label={toggleLabel}>
        <button
          ref={toggleRef}
          type="button"
          className={discographySearchButton()}
          onClick={open ? close : onOpen}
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
