"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";

import { SYSTEM_STATUS_HREF } from "@components/SystemStatusBanner/constants";
import { infoTooltipContent } from "@components/ui/InfoTooltip/styles";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@components/ui/Tooltip";
import { useAcoustidStatus } from "@hooks/api/queries/useAcoustidStatus";

import { useSettingsNavigate } from "../../components/SettingsSaveScope";
import { acoustidAttentionOf } from "./helpers";
import { attentionIcon, attentionLink, attentionRow } from "./styles";

export function AcoustidKeyAttention() {
  const { t } = useTranslation(["settings", "appShell"]);
  const navigate = useSettingsNavigate();
  const { data } = useAcoustidStatus();
  const attention = acoustidAttentionOf(data?.messageCode);
  if (attention === null) return null;
  const message = t(attention.message);

  return (
    <span className={attentionRow()}>
      <TooltipProvider delayDuration={150}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" aria-label={message} className={attentionIcon({ tone: attention.tone })}>
              <TriangleAlert className="size-3.5" aria-hidden />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" align="start" className={infoTooltipContent()}>
            {message}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <button
        type="button"
        className={attentionLink({ tone: attention.tone })}
        onClick={() => navigate(SYSTEM_STATUS_HREF)}
      >
        {t("appShell:systemStatusBanner.details")}
      </button>
    </span>
  );
}
