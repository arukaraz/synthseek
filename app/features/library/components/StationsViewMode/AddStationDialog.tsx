"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@components/ui/Dialog";
import { SegmentTabs } from "@components/ui/SegmentTabs";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AddressTab } from "./AddressTab";
import { STATION_ADD_TABS } from "./constants";
import { DirectoryTab } from "./DirectoryTab";
import { stationDialogBody } from "./styles";
import type { AddStationDialogProps, StationAddTab } from "./types";

export function AddStationDialog({ open, onOpenChange }: AddStationDialogProps) {
  const { t } = useTranslation("library");
  const [tab, setTab] = useState<StationAddTab>("directory");

  const handleOpenChange = (next: boolean) => {
    if (!next) setTab("directory");
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("stations.add.title")}</DialogTitle>
          <DialogDescription>{t("stations.add.description")}</DialogDescription>
        </DialogHeader>
        <div className={stationDialogBody()}>
          <SegmentTabs
            items={STATION_ADD_TABS.map((value) => ({ value, label: t(`stations.add.tabs.${value}`) }))}
            value={tab}
            onValueChange={setTab}
            layoutId="library-station-add-tabs"
            ariaLabel={t("stations.add.tabs.label")}
          />
          <div role="tabpanel" hidden={tab !== "directory"}>
            <DirectoryTab />
          </div>
          <div role="tabpanel" hidden={tab !== "address"}>
            <AddressTab onAdded={() => handleOpenChange(false)} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
