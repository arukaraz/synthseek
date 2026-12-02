"use client";

import { RequestStatus } from "@api/__generated__/types";
import { StatusBadge } from "@components/StatusBadge";
import { cn } from "@utils/cn";
import { REQUEST_STATUS_CONFIG } from "@utils/statusConfig";
import { useTranslation } from "react-i18next";

import { stateBadge } from "./styles";
import type { TrackStateBadgeProps } from "./types";

export function TrackStateBadge({ state }: TrackStateBadgeProps) {
  const { t } = useTranslation("components");

  if (state.status === null) return null;

  if (state.status === RequestStatus.enum.complete) {
    const complete = REQUEST_STATUS_CONFIG[RequestStatus.enum.complete];
    return (
      <span className={cn(stateBadge(), complete.color, complete.borderColor)} data-cy="catalog-in-library">
        {t("catalogBrowse.inLibrary")}
      </span>
    );
  }

  return <StatusBadge status={state.status} size="sm" />;
}
