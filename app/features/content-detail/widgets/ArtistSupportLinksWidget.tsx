"use client";

import { useArtistSupportLinks } from "@hooks/api/queries/content-detail";
import { memo, useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { DetailSection } from "../components/DetailSection";
import { PurchaseLinks, PurchaseLinksToggle } from "../components/PurchaseLinks";
import type { ArtistSupportLinksWidgetProps } from "../types";

function ArtistSupportLinksWidgetComponent({ catalogArtistId, artistName }: ArtistSupportLinksWidgetProps) {
  const { t } = useTranslation("contentDetail");
  const { data, isLoading } = useArtistSupportLinks({ catalogArtistId, artistName });
  const [explained, setExplained] = useState(false);
  const noteId = useId();
  const links = data?.links ?? [];
  const toggleExplained = () => setExplained((open) => !open);

  return (
    <DetailSection
      title={t("sections.supportArtist")}
      isLoading={isLoading || data?.pending === true}
      isEmpty={links.length === 0}
      trailingSlot={<PurchaseLinksToggle noteId={noteId} explained={explained} onToggle={toggleExplained} />}
    >
      <PurchaseLinks links={links} noteId={noteId} explained={explained} onToggleExplained={toggleExplained} />
    </DetailSection>
  );
}

export const ArtistSupportLinksWidget = memo(ArtistSupportLinksWidgetComponent);
