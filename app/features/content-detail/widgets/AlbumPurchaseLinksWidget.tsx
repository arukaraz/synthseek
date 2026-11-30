"use client";

import { DropImportModal } from "@features/drop-import";
import { useAlbumPurchaseLinks } from "@hooks/api/queries/content-detail";
import { memo, useState } from "react";
import { useTranslation } from "react-i18next";

import { DetailSection } from "../components/DetailSection";
import { PurchaseLinks } from "../components/PurchaseLinks";
import type { AlbumPurchaseLinksWidgetProps } from "../types";

function AlbumPurchaseLinksWidgetComponent({ catalogAlbumId }: AlbumPurchaseLinksWidgetProps) {
  const { t } = useTranslation("contentDetail");
  const { data, isLoading } = useAlbumPurchaseLinks({ catalogAlbumId });
  const [importOpen, setImportOpen] = useState(false);
  const links = data?.links ?? [];

  return (
    <>
      <DetailSection
        title={t("sections.whereToBuy")}
        isLoading={isLoading || data?.pending === true}
        isEmpty={links.length === 0}
      >
        <PurchaseLinks links={links} onImport={() => setImportOpen(true)} />
      </DetailSection>
      <DropImportModal open={importOpen} onOpenChange={setImportOpen} />
    </>
  );
}

export const AlbumPurchaseLinksWidget = memo(AlbumPurchaseLinksWidgetComponent);
