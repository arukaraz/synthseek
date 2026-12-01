"use client";

import { useTranslation } from "react-i18next";

import { IntegrationStatusBadge } from "./IntegrationStatusBadge";
import type { IntegrationStatusProps } from "./types";

export function LidarrStatusBadge(props: IntegrationStatusProps) {
  const { t } = useTranslation("settings");
  const labels = {
    healthy: t("lidarr.status.healthy"),
    unhealthy: t("lidarr.status.unhealthy"),
    not_configured: t("lidarr.status.notConfigured"),
  };
  return <IntegrationStatusBadge {...props} labels={labels} />;
}
