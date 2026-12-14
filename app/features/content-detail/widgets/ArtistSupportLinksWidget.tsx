"use client";

import { useArtistSupportLinks } from "@hooks/api/queries/content-detail";
import { memo } from "react";
import { useTranslation } from "react-i18next";

import { DetailSection } from "../components/DetailSection";
import { PurchaseLinks, SUPPORT_LINKS_COLLAPSED_LIMIT } from "../components/PurchaseLinks";
import type { ArtistSupportLinksWidgetProps } from "../types";

function ArtistSupportLinksWidgetComponent({ catalogArtistId, artistName }: ArtistSupportLinksWidgetProps) {
  const { t } = useTranslation("contentDetail");
  const { data, isLoading } = useArtistSupportLinks({ catalogArtistId, artistName });
  const links = data?.links ?? [];

  return (
    <DetailSection
      title={t("sections.supportArtist")}
      isLoading={isLoading || data?.pending === true}
      isEmpty={links.length === 0}
    >
      <PurchaseLinks links={links} collapsedLimit={SUPPORT_LINKS_COLLAPSED_LIMIT} />
    </DetailSection>
  );
}

export const ArtistSupportLinksWidget = memo(ArtistSupportLinksWidgetComponent);
