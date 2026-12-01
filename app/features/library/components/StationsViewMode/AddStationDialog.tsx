"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@components/ui/Dialog";
import { InfoTooltip } from "@components/ui/InfoTooltip";
import { SegmentTabs } from "@components/ui/SegmentTabs";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { AddressTab } from "./AddressTab";
import { STATION_ADD_TABS } from "./constants";
import { DirectoryTab } from "./DirectoryTab";
import {
  addStationDialog,
  stationDialogBody,
  stationDialogDescription,
  stationDialogTabPanel,
  stationDialogTitleRow,
} from "./styles";
import type { AddStationDialogProps, StationAddTab } from "./types";

export function AddStationDialog({ open, onOpenChange }: AddStationDialogProps) {
  const { t } = useTranslation("library");
  const [tab, setTab] = useState<StationAddTab>("directory");
  const description = t("stations.add.description");
  const titleRowRef = useRef<HTMLDivElement>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) setTab("directory");
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={addStationDialog()}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          titleRowRef.current?.focus();
        }}
      >
        <DialogHeader>
          <div ref={titleRowRef} tabIndex={-1} className={stationDialogTitleRow()}>
            <DialogTitle>{t("stations.add.title")}</DialogTitle>
            <InfoTooltip description={description} side="bottom" align="start" />
          </div>
          <DialogDescription className={stationDialogDescription()}>{description}</DialogDescription>
        </DialogHeader>
        <div className={stationDialogBody()}>
          <SegmentTabs
            items={STATION_ADD_TABS.map((value) => ({ value, label: t(`stations.add.tabs.${value}`) }))}
            value={tab}
            onValueChange={setTab}
            layoutId="library-station-add-tabs"
            ariaLabel={t("stations.add.tabs.label")}
          />
          <div role="tabpanel" hidden={tab !== "directory"} className={stationDialogTabPanel()}>
            <DirectoryTab />
          </div>
          <div role="tabpanel" hidden={tab !== "address"} className={stationDialogTabPanel()}>
            <AddressTab onAdded={() => handleOpenChange(false)} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
