"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { formatRelativeTime } from "@utils/formatters";

import { EDITION_CHANGE_WHY_KEYS } from "./constants";
import { EditionChangeSongs } from "./EditionChangeSongs";
import { editionLabel } from "./helpers";
import {
  editionFrom,
  editionName,
  editionPhoneBody,
  editionPhoneList,
  editionPhoneRow,
  editionPhoneToggle,
} from "./styles";
import type { EditionChangeListProps } from "./types";

export function EditionChangeList({ changes, expanded, onToggle, onChange }: EditionChangeListProps) {
  const { t } = useTranslation("settings");

  return (
    <ul className={editionPhoneList()}>
      {changes.map((change) => {
        const open = expanded.includes(change.id);
        const Icon = open ? ChevronUp : ChevronDown;
        const albumId = change.to.albumId;
        return (
          <li key={change.id} className={editionPhoneRow()}>
            <div className={editionPhoneBody()}>
              <span className={editionName()}>{change.to.name}</span>
              <span className={editionFrom()}>
                {t("editionChanges.fromTo", {
                  from: editionLabel(change.from, t),
                  to: editionLabel(change.to, t),
                })}
              </span>
              <button
                type="button"
                className={editionPhoneToggle()}
                aria-expanded={open}
                onClick={() => onToggle(change.id)}
              >
                {t("editionChanges.summary", {
                  count: change.moves.length,
                  why: t(EDITION_CHANGE_WHY_KEYS[change.reason]),
                  when: formatRelativeTime(change.at),
                })}
                <Icon aria-hidden />
              </button>
              {open ? <EditionChangeSongs change={change} showWhen={false} /> : null}
            </div>
            {albumId === null ? null : (
              <Button
                variant="secondary"
                size="sm"
                aria-label={t("editionChanges.changeLabel", { name: change.to.name })}
                onClick={() => onChange(albumId)}
              >
                {t("editionChanges.changeShort")}
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
