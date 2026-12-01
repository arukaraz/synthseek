"use client";

import { useTranslation } from "react-i18next";

import { cn } from "@utils/cn";

import { statusBadge, statusDot, statusSupportingText } from "../../styles";
import { INTEGRATION_STATUS_TONE } from "./constants";
import { localizedHealthParams } from "./helpers";
import type { IntegrationStatusBadgeProps } from "./types";

export function IntegrationStatusBadge({
  status,
  labels,
  message,
  messageCode,
  messageParams,
  attention,
}: IntegrationStatusBadgeProps) {
  const { t: tHealth } = useTranslation("health");
  const tone = attention?.tone ?? INTEGRATION_STATUS_TONE[status];
  const supporting = messageCode ? tHealth(messageCode, localizedHealthParams(messageParams)) : message;

  return (
    <div className="flex flex-col gap-1">
      <span role="status" aria-live="polite" className={cn(statusBadge({ tone }))}>
        <span className={statusDot({ tone })} />
        {attention?.label ?? labels[status]}
      </span>
      {supporting ? <p className={statusSupportingText()}>{supporting}</p> : null}
    </div>
  );
}
