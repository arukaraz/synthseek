"use client";

import { Trans, useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { Spinner } from "@components/ui/Spinner";
import { useRatingSyncPreview } from "@hooks/api";
import { PLAYBACK_SERVER_NAMES } from "@utils/playback-servers";

import { RATING_SYNC_UNAVAILABLE_KEYS } from "../constants";
import {
  listeningFailure,
  ratingPreview,
  ratingPreviewActions,
  ratingPreviewList,
  ratingPreviewTitle,
  ratingPreviewWarning,
} from "../styles";
import type { RatingSyncPreviewProps } from "../types";

export function RatingSyncPreview({ server, busy, onCancel, onConfirm }: RatingSyncPreviewProps) {
  const { t } = useTranslation("settings");
  const preview = useRatingSyncPreview(server, true);
  const name = PLAYBACK_SERVER_NAMES[server];
  const data = preview.data;
  const ready = data?.kind === "ready" ? data : null;
  const value = <strong className="text-fg" />;

  return (
    <div
      className={ratingPreview()}
      role="region"
      aria-label={t("profile.connected.ratingSync.preview.region", { server: name })}
    >
      <p className={ratingPreviewTitle()}>{t("profile.connected.ratingSync.preview.title")}</p>
      {preview.isLoading ? <Spinner size="sm" /> : null}
      {preview.isError ? (
        <p className={listeningFailure()} role="alert">
          {t("profile.connected.ratingSync.preview.failed")}
        </p>
      ) : null}
      {data?.kind === "unavailable" ? (
        <p className={listeningFailure()} role="alert">
          {t(RATING_SYNC_UNAVAILABLE_KEYS[data.reason], { server: name })}
        </p>
      ) : null}
      {ready ? (
        <ul className={ratingPreviewList()}>
          <li>
            <Trans
              t={t}
              i18nKey="profile.connected.ratingSync.preview.theirs"
              count={ready.theirsOnly}
              values={{ server: name }}
              components={{ value }}
            />
          </li>
          <li>
            <Trans
              t={t}
              i18nKey="profile.connected.ratingSync.preview.ours"
              count={ready.oursOnly}
              values={{ server: name }}
              components={{ value }}
            />
          </li>
          <li>
            {ready.conflicts === 0 ? (
              t("profile.connected.ratingSync.preview.noConflicts")
            ) : (
              <Trans
                t={t}
                i18nKey="profile.connected.ratingSync.preview.conflicts"
                count={ready.conflicts}
                values={{ server: name }}
                components={{ value }}
              />
            )}
          </li>
          <li>{t("profile.connected.ratingSync.preview.noRemoval", { server: name })}</li>
          {ready.likesWarning ? (
            <li className={ratingPreviewWarning()}>
              {t("profile.connected.ratingSync.preview.likes", { server: name })}
            </li>
          ) : null}
        </ul>
      ) : null}
      <div className={ratingPreviewActions()}>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t("profile.connected.ratingSync.preview.cancel")}
        </Button>
        <Button size="sm" onClick={onConfirm} disabled={ready === null || busy}>
          {t("profile.connected.ratingSync.preview.turnOn")}
        </Button>
      </div>
    </div>
  );
}
