"use client";

import { playerActions, useQueuePresence } from "@hooks/ui/player";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { canCustomizeRequestsFE } from "@utils/authorization";
import { CircleMinus, CirclePlus, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

import { trackFileTarget } from "../../../helpers";
import type { LibraryMenuAction } from "../../../types";
import { LibraryActionMenu } from "../../LibraryActionMenu";
import { fileMenuActions } from "../../LibraryFileFlow";
import { localMenuActions } from "../../LocalTrackFlow";
import { actionsCell, rowKebab } from "../styles";
import { canSearchBetterQuality, needsCatalogMatchFirst, trackQueueAction } from "./helpers";
import type { TrackActionsCellProps } from "./types";

export function TrackActionsCell({
  item,
  onEnqueue,
  onSearchBetterQuality,
  fileActions,
  localActions,
}: TrackActionsCellProps) {
  const { t } = useTranslation("library");
  const { isAdmin, currentUser } = useAuthContext();
  const presenceOf = useQueuePresence();
  const queueAction = trackQueueAction(item.playable, presenceOf(item.id));

  const actions: LibraryMenuAction[] = [
    ...localMenuActions(item, localActions, canCustomizeRequestsFE(currentUser)),
    {
      key: "upgrade",
      icon: Sparkles,
      label: t("page.actions.searchBetterQuality"),
      onSelect: () => onSearchBetterQuality([item.id]),
      disabled: !canSearchBetterQuality(item),
      hint: needsCatalogMatchFirst(item) ? t("page.actions.findInCatalogFirst") : undefined,
    },
    ...(queueAction === "add"
      ? [
          {
            key: "queue",
            icon: CirclePlus,
            label: t("page.actions.addToQueue"),
            onSelect: () => void onEnqueue([item.id]),
          },
        ]
      : []),
    ...(queueAction === "remove"
      ? [
          {
            key: "unqueue",
            icon: CircleMinus,
            label: t("page.actions.removeFromQueue"),
            onSelect: () => playerActions.removeTrackFromQueue(item.id),
          },
        ]
      : []),
    ...fileMenuActions(trackFileTarget(item), fileActions, isAdmin),
  ];

  return (
    <div className={actionsCell()}>
      <LibraryActionMenu
        title={item.title}
        subtitle={item.artist}
        triggerLabel={t("page.actions.trackMenu", { title: item.title })}
        triggerClassName={rowKebab()}
        actions={actions}
      />
    </div>
  );
}
