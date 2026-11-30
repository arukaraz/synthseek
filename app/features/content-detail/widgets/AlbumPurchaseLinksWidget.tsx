"use client";

import { DropImportModal } from "@features/drop-import";
import { useAlbumPurchaseLinks } from "@hooks/api/queries/content-detail";
import { memo, useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { DetailSection } from "../components/DetailSection";
import { PurchaseLinks, PurchaseLinksToggle } from "../components/PurchaseLinks";
import type { AlbumPurchaseLinksWidgetProps } from "../types";

function AlbumPurchaseLinksWidgetComponent({ catalogAlbumId }: AlbumPurchaseLinksWidgetProps) {
  const { t } = useTranslation("contentDetail");
  const { data, isLoading } = useAlbumPurchaseLinks({ catalogAlbumId });
  const [explained, setExplained] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const noteId = useId();
  const links = data?.links ?? [];
  const toggleExplained = () => setExplained((open) => !open);

  return (
    <>
      <DetailSection
        title={t("sections.whereToBuy")}
        isLoading={isLoading || data?.pending === true}
        isEmpty={links.length === 0}
        trailingSlot={<PurchaseLinksToggle noteId={noteId} explained={explained} onToggle={toggleExplained} />}
      >
        <PurchaseLinks
          links={links}
          noteId={noteId}
          explained={explained}
          onToggleExplained={toggleExplained}
          onImport={() => setImportOpen(true)}
        />
      </DetailSection>
      <DropImportModal open={importOpen} onOpenChange={setImportOpen} />
    </>
  );
}

export const AlbumPurchaseLinksWidget = memo(AlbumPurchaseLinksWidgetComponent);
