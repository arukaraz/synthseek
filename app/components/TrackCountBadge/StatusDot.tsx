"use client";

import { cn } from "@utils/cn";
import { REQUEST_STATUS_CONFIG } from "@utils/statusConfig";
import { useTranslation } from "react-i18next";

import { statusDotTone } from "./helpers";
import { statusDot, statusIcon } from "./styles";
import type { StatusDotProps } from "./types";

export function StatusDot({ status }: StatusDotProps) {
  const { t } = useTranslation("status");
  const label = t(`request.${status}.label`);
  const config = REQUEST_STATUS_CONFIG[status];
  const StatusIcon = config.icon;

  return (
    <>
      <span
        role="img"
        aria-label={label}
        title={label}
        data-status-dot={statusDotTone(status)}
        className={cn(statusDot(), config.glowColor)}
      />
      <StatusIcon aria-hidden className={statusIcon()} />
    </>
  );
}
