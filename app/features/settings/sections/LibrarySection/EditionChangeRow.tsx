"use client";

import { ArrowLeftRight, ChevronDown, ChevronUp } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { CardArtwork } from "@features/library/components/LibraryCard/CardArtwork";
import { formatRelativeTime } from "@utils/formatters";

import { EDITION_CHANGE_ICONS, EDITION_CHANGE_WHY_KEYS } from "./constants";
import { EditionChangeSongs } from "./EditionChangeSongs";
import { editionMovedFrom } from "./helpers";
import {
  editionArt,
  editionArtist,
  editionBody,
  editionCover,
  editionMeta,
  editionMoved,
  editionMovedFrom as editionMovedFromStyle,
  editionReason,
  editionRow,
  editionRowActions,
  editionRowButton,
  editionSongsPanel,
  editionTitle,
} from "./styles";
import type { EditionChangeRowProps } from "./types";

export function EditionChangeRow({ change, open, onToggle, onChange }: EditionChangeRowProps) {
  const { t } = useTranslation("settings");
  const why = t(EDITION_CHANGE_WHY_KEYS[change.reason]);
  const ReasonIcon = EDITION_CHANGE_ICONS[change.reason];
  const ToggleIcon = open ? ChevronUp : ChevronDown;
  const albumId = change.to.albumId;
  const panelId = `edition-change-${change.id}`;

  return (
    <li className={editionRow()}>
      <span className={editionArt()}>
        <span className={editionCover()}>
          <CardArtwork src={change.cover} name={change.to.name} sizes="44px" />
        </span>
        <span className={editionReason()} title={why}>
          <ReasonIcon aria-hidden />
        </span>
      </span>
      <div className={editionBody()}>
        <span className={editionTitle()}>
          {change.to.name}
          {change.artist === null ? null : <span className={editionArtist()}> · {change.artist}</span>}
        </span>
        <span className={editionMoved()}>
          <Trans
            t={t}
            i18nKey="editionChanges.movedHere"
            count={change.moves.length}
            values={{ from: editionMovedFrom(change, t) }}
            components={{ from: <span className={editionMovedFromStyle()} /> }}
          />
        </span>
        <span className={editionMeta()}>
          <span>{why}</span>
          <span aria-hidden>·</span>
          <span>{formatRelativeTime(change.at)}</span>
          <span aria-hidden>·</span>
          <span>
            {t("editionChanges.tracks", {
              from: t("editionChanges.songCount", { count: change.from.tracks }),
              to: t("editionChanges.songCount", { count: change.to.tracks }),
            })}
          </span>
        </span>
        <div className={editionRowActions()}>
          <Button
            variant="ghost"
            size="sm"
            className={editionRowButton()}
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            onClick={() => onToggle(change.id)}
          >
            <ToggleIcon aria-hidden />
            {open ? t("editionChanges.hideSongs") : t("editionChanges.seeSongs")}
          </Button>
          {albumId === null ? null : (
            <Button
              variant="ghost"
              size="sm"
              className={editionRowButton()}
              aria-label={t("editionChanges.changeLabel", { name: change.to.name })}
              onClick={() => onChange(albumId)}
            >
              <ArrowLeftRight aria-hidden />
              {t("editionChanges.change")}
            </Button>
          )}
        </div>
        {open ? (
          <div id={panelId} className={editionSongsPanel()}>
            <EditionChangeSongs change={change} />
          </div>
        ) : null}
      </div>
    </li>
  );
}
