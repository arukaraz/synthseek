"use client";

import { ExternalLink, Pencil, Play, RefreshCcw, Square, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { LibraryMenuAction } from "../../types";
import { LibraryActionMenu } from "../LibraryActionMenu";
import { actionsCell, rowKebab } from "../LibraryTable/styles";
import { stationMenuKeys, webAddressOf } from "./helpers";
import type { StationActionsCellProps, StationMenuKey } from "./types";

export function StationActionsCell({ station, actions }: StationActionsCellProps) {
  const { t } = useTranslation("library");
  const status = actions.statusOf(station.id);

  const entries: Record<StationMenuKey, LibraryMenuAction> = {
    play: { key: "play", icon: Play, label: t("stations.menu.play"), onSelect: () => actions.onPlay(station) },
    stop: { key: "stop", icon: Square, label: t("stations.menu.stop"), onSelect: () => actions.onPlay(station) },
    website: {
      key: "website",
      icon: ExternalLink,
      label: t("stations.menu.website"),
      onSelect: () => {
        const address = webAddressOf(station.homepageUrl);
        if (address !== null) window.open(address, "_blank", "noopener,noreferrer");
      },
    },
    edit: { key: "edit", icon: Pencil, label: t("stations.menu.edit"), onSelect: () => actions.onEdit(station) },
    refresh: {
      key: "refresh",
      icon: RefreshCcw,
      label: t("stations.menu.refresh"),
      onSelect: () => actions.onRefresh(station),
    },
    remove: {
      key: "remove",
      icon: Trash2,
      label: t("stations.menu.remove"),
      onSelect: () => actions.onRemove(station),
      tone: "danger",
      separated: true,
    },
  };

  return (
    <div className={actionsCell()}>
      <LibraryActionMenu
        title={station.name}
        triggerLabel={t("stations.menu.trigger", { name: station.name })}
        triggerClassName={rowKebab()}
        actions={stationMenuKeys(station, status).map((key) => entries[key])}
      />
    </div>
  );
}
