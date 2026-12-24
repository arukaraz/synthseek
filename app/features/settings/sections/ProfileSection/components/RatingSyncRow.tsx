"use client";

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Switch } from "@components/ui/Switch";
import { useSetRatingSync } from "@hooks/api";
import { PLAYBACK_SERVER_NAMES } from "@utils/playback-servers";

import { listeningToggleLabel, listeningToggleRow } from "../styles";
import type { RatingSyncRowProps } from "../types";
import { RatingSyncPreview } from "./RatingSyncPreview";

export function RatingSyncRow({ server, enabled }: RatingSyncRowProps) {
  const { t } = useTranslation("settings");
  const [asking, setAsking] = useState(false);
  const setSync = useSetRatingSync();
  const switchRef = useRef<HTMLButtonElement>(null);
  const name = PLAYBACK_SERVER_NAMES[server];
  const label = t("profile.connected.ratingSync.label", { server: name });
  const showPreview = asking && !enabled;

  const dismiss = () => {
    setAsking(false);
    switchRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className={listeningToggleRow()}>
        <div className="min-w-0 flex-1">
          <p className={listeningToggleLabel()}>{label}</p>
          <p className="text-fg/50 text-xs">
            {enabled ? t("profile.connected.ratingSync.on", { server: name }) : t("profile.connected.ratingSync.off")}
          </p>
        </div>
        <Switch
          ref={switchRef}
          checked={enabled || asking}
          onCheckedChange={(next) => {
            if (next) setAsking(true);
            else if (enabled) {
              setAsking(false);
              setSync.mutate({ server, enabled: false });
            } else setAsking(false);
          }}
          aria-label={label}
        />
      </div>
      {showPreview ? (
        <RatingSyncPreview
          server={server}
          busy={setSync.isPending}
          onCancel={dismiss}
          onConfirm={() => setSync.mutate({ server, enabled: true }, { onSuccess: dismiss })}
        />
      ) : null}
    </div>
  );
}
