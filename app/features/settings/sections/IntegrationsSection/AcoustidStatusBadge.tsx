"use client";

import { useTranslation } from "react-i18next";

import { useAcoustidStatus } from "@hooks/api/queries/useAcoustidStatus";

import { IntegrationStatusBadge } from "./IntegrationStatusBadge";

export function AcoustidStatusBadge() {
  const { t } = useTranslation("settings");
  const { data } = useAcoustidStatus();
  if (!data) return null;
  const ready = data.messageCode === "ACOUSTID_READY";
  const soon = data.messageCode === "ACOUSTID_USER_KEY_SOON";
  const labels = {
    healthy: t("metadata.enrichment.acoustidStatus.healthy"),
    unhealthy: t("metadata.enrichment.acoustidStatus.unhealthy"),
    not_configured: t("metadata.enrichment.acoustidStatus.notConfigured"),
  };
  return (
    <IntegrationStatusBadge
      status={data.status}
      labels={labels}
      attention={soon ? { tone: "warning", label: t("metadata.enrichment.acoustidStatus.soon") } : undefined}
      message={ready ? undefined : data.message}
      messageCode={ready ? undefined : data.messageCode}
      messageParams={data.messageParams}
    />
  );
}
