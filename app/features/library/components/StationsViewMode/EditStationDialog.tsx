"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@components/ui/Dialog";
import { useTranslation } from "react-i18next";

import { EditStationForm } from "./EditStationForm";
import type { EditStationDialogProps } from "./types";

export function EditStationDialog({ station, onClose }: EditStationDialogProps) {
  const { t } = useTranslation("library");

  return (
    <Dialog
      open={station !== null}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("stations.edit.title")}</DialogTitle>
          <DialogDescription>{t("stations.edit.description")}</DialogDescription>
        </DialogHeader>
        {station === null ? null : <EditStationForm key={station.id} station={station} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
