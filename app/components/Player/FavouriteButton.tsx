"use client";

import { cn } from "@utils/cn";
import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LockedControl } from "./LockedControl";
import { labelled } from "./helpers";
import { iconButton } from "./styles";
import type { PlayerTrackButtonProps } from "./types";

export function FavouriteButton({ view, actions, size, className }: PlayerTrackButtonProps) {
  const { t } = useTranslation("player");
  const mark = size === "stage" ? "size-4" : "@player:size-4 size-5";

  if (view.live !== null) {
    return (
      <LockedControl
        icon={Heart}
        label={t("controls.favorite")}
        size={size}
        className={className}
        iconClassName={mark}
      />
    );
  }

  return (
    <button
      type="button"
      className={cn(iconButton({ tone: view.favorite ? "favorite" : "muted", size }), className)}
      onClick={actions.toggleFavorite}
      {...labelled(view.favorite ? t("controls.unfavorite") : t("controls.favorite"))}
      aria-pressed={view.favorite}
    >
      <Heart className={cn(mark, view.favorite ? "fill-current" : undefined)} />
    </button>
  );
}
