"use client";

import { Star, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { IconButton } from "@components/ui/IconButton";

import { useNeverLabels } from "../../hooks/useNeverLabels";
import { neverEntries } from "./helpers";
import { tagKind, tagStar, vetoTag, vetoTagList, vetoTagText } from "./styles";
import type { NeverTagsProps } from "./types";

export function NeverTags({ never, onRemove }: NeverTagsProps) {
  const { t } = useTranslation("widgets");
  const labelOf = useNeverLabels(never);
  const entries = neverEntries(never);
  if (entries.length === 0) return null;

  return (
    <ul className={vetoTagList()}>
      {entries.map((entry) => {
        const label = labelOf(entry);
        return (
          <li key={`${entry.kind}|${entry.value}`} className={vetoTag()}>
            {entry.kind === "rating" ? <Star className={tagStar()} aria-hidden /> : null}
            <span className={vetoTagText()}>{label}</span>
            <span className={tagKind()}>{t(`neverInclude.kind.${entry.kind}`)}</span>
            <IconButton
              icon={X}
              size="sm"
              animated={false}
              aria-label={t("neverInclude.remove", { name: label })}
              onClick={() => onRemove(entry)}
            />
          </li>
        );
      })}
    </ul>
  );
}
