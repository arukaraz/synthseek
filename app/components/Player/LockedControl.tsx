"use client";

import { cn } from "@utils/cn";
import { useTranslation } from "react-i18next";

import { LockedAction } from "@components/ui/LockedAction";

import { iconButton, lockedControl, stageCorner } from "./styles";
import type { LockedControlProps } from "./types";

export function LockedControl({
  icon: Icon,
  label,
  reason = "unavailable",
  size,
  shape = "round",
  className,
  iconClassName,
}: LockedControlProps) {
  const { t } = useTranslation("player");

  return (
    <span className={className}>
      <LockedAction label={label} hint={t(`live.${reason}`)}>
        <span
          className={cn(shape === "corner" ? stageCorner({ active: false }) : iconButton({ size }), lockedControl())}
        >
          <Icon className={iconClassName} aria-hidden />
        </span>
      </LockedAction>
    </span>
  );
}
