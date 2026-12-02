"use client";

import { SearchIntent } from "@api/__generated__/types";
import { ArrowRight, Tags } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "react-i18next";

import { genreNotice, genreNoticeLabel, genreNoticeLink } from "./styles";
import type { GenreNoticeProps } from "./types";

export function GenreNotice({ classification }: GenreNoticeProps) {
  const { t } = useTranslation("search");
  const { intent, genreId, genreName } = classification;

  if (intent !== SearchIntent.enum.genre || !genreId || !genreName) return null;

  return (
    <p className={genreNotice()} data-cy="search-genre-notice">
      <Tags className="size-4 shrink-0" aria-hidden />
      <span className={genreNoticeLabel()}>{t("results.genreNotice", { genre: genreName })}</span>
      <Link href={`/discover/category/${encodeURIComponent(genreId)}`} className={genreNoticeLink()}>
        {t("results.genreNoticeLink", { genre: genreName })}
        <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </p>
  );
}
