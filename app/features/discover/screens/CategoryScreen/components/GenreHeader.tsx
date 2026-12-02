"use client";

import { ImageWithFallback } from "@components/ImageWithFallback";
import { ArrowLeft, Tags } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

import { GENRE_COVER_SIZES } from "../constants";
import { genreBack, genreCover, genreHeader, genreIdentity, genreKicker, genreName } from "../styles";
import type { GenreHeaderProps } from "../types";

export function GenreHeader({ genre }: GenreHeaderProps) {
  const { t } = useTranslation("discover");
  const router = useRouter();

  return (
    <header className={genreHeader()}>
      <button type="button" onClick={() => router.back()} className={genreBack()}>
        <ArrowLeft className="size-4" aria-hidden />
        {t("category.back")}
      </button>
      {genre ? (
        <div className={genreIdentity()}>
          <span className={genreCover()}>
            <ImageWithFallback
              src={genre.images[0]?.url ?? null}
              alt=""
              fill
              sizes={GENRE_COVER_SIZES}
              priority
              fallbackIcon={Tags}
            />
          </span>
          <div>
            <p className={genreKicker()}>{t("category.genreLabel")}</p>
            <h1 className={genreName()}>{genre.name}</h1>
          </div>
        </div>
      ) : null}
    </header>
  );
}
