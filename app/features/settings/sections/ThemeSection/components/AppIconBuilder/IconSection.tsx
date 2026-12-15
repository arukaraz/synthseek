"use client";

import { APP_ICON_FIELDS } from "@theme/contract";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

import { changeDot } from "../VisualMode/styles";
import { SECTION_DOM_PREFIX } from "./constants";
import { isFieldOff, sectionCopyOf } from "./helpers";
import { IconFieldRow } from "./IconFieldRow";
import {
  chevronGlyph,
  groupHeader,
  sectionBadge,
  sectionCard,
  sectionChevron,
  sectionHeader,
  sectionHeading,
  sectionName,
  sectionNote,
  sectionPanel,
  sectionSub,
  sectionTitle,
} from "./styles";
import type { IconSectionProps, SectionCopy } from "./types";

export function IconSection({
  section,
  index,
  open,
  selected,
  dirty,
  declared,
  config,
  changed,
  unsaved,
  onToggle,
  onWrite,
  onReset,
  sectionRef,
}: IconSectionProps) {
  const { t } = useTranslation("themeEditor");
  const copy: Record<string, SectionCopy> = t("appIcon.sections", { returnObjects: true });
  const { name, sub } = sectionCopyOf(copy, section.id);
  const panelId = `${SECTION_DOM_PREFIX}${section.id}-panel`;

  return (
    <div
      id={`${SECTION_DOM_PREFIX}${section.id}`}
      ref={(element) => sectionRef(section.id, element)}
      className={sectionCard({ selected })}
    >
      <h3 className={sectionHeading()}>
        <button
          type="button"
          className={sectionHeader({ open })}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onToggle(section.id)}
        >
          <span className={sectionBadge({ selected })}>{index + 1}</span>
          <span className={sectionTitle()}>
            <span className={sectionName()}>{name}</span>
            {sub !== "" ? <span className={sectionSub()}>{sub}</span> : null}
          </span>
          {dirty ? (
            <span className={changeDot()} title={t("bar.unsaved")}>
              <span className="sr-only">{t("bar.unsaved")}</span>
            </span>
          ) : null}
          <span className={sectionChevron()} aria-hidden>
            <ChevronDown className={chevronGlyph({ open })} />
          </span>
        </button>
      </h3>
      {open ? (
        <div id={panelId} className={sectionPanel()}>
          {section.groups.map((group) => (
            <section key={group.id ?? "main"} aria-label={group.id === null ? name : t(`appIcon.groups.${group.id}`)}>
              {group.id !== null ? <h4 className={groupHeader()}>{t(`appIcon.groups.${group.id}`)}</h4> : null}
              {group.fields.map((fieldName) => {
                const field = APP_ICON_FIELDS.get(fieldName);
                if (field === undefined) return null;
                return (
                  <IconFieldRow
                    key={fieldName}
                    field={field}
                    declared={declared.get(fieldName)}
                    config={config}
                    off={isFieldOff(fieldName, config)}
                    changed={changed.has(fieldName)}
                    unsaved={unsaved.has(fieldName)}
                    onWrite={onWrite}
                    onReset={onReset}
                  />
                );
              })}
            </section>
          ))}
          {section.id === "corners" ? <p className={sectionNote()}>{t("appIcon.cornersNote")}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
