"use client";

import { cn } from "@utils/cn";
import { SkipBack, SkipForward } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LockedControl } from "./LockedControl";
import { labelled } from "./helpers";
import { iconButton } from "./styles";
import type { SkipButtonProps } from "./types";

export function SkipButton({ view, actions, direction, size, className, iconClassName }: SkipButtonProps) {
  const { t } = useTranslation("player");
  const Icon = direction === "previous" ? SkipBack : SkipForward;
  const label = view.live === null ? t(`controls.${direction}`) : t(`live.${direction}`);
  const mark = cn(iconClassName, "fill-current");

  if (view.live !== null && !view.live.canSkip) {
    return <LockedControl icon={Icon} label={label} size={size} className={className} iconClassName={mark} />;
  }

  return (
    <button
      type="button"
      className={cn(iconButton({ size }), className)}
      onClick={direction === "previous" ? actions.previous : actions.next}
      {...labelled(label)}
    >
      <Icon className={mark} />
    </button>
  );
}
