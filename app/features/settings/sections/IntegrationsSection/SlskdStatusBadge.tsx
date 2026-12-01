"use client";

import { useTranslation } from "react-i18next";

import { IntegrationStatusBadge } from "./IntegrationStatusBadge";
import type { IntegrationStatusProps } from "./types";

export function SlskdStatusBadge(props: IntegrationStatusProps) {
  const { t } = useTranslation("settings");
  const labels = {
    healthy: t("slskd.status.healthy"),
    unhealthy: t("slskd.status.unhealthy"),
    not_configured: t("slskd.status.notConfigured"),
  };
  return <IntegrationStatusBadge {...props} labels={labels} />;
}
