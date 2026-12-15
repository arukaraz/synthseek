"use client";

import { useTranslation } from "react-i18next";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { cn } from "@utils/cn";

import { changeDot, sectionButton, sectionsList, sectionWithInfo, sectionWithInfoButton } from "./styles";
import type { SectionEntry, SectionNavProps } from "./types";

export function SectionNav({ sections, current, onSelect }: SectionNavProps) {
  const { t } = useTranslation("themeEditor");

  const entry = (section: SectionEntry, className?: string) => (
    <button
      key={section.id}
      type="button"
      className={cn(sectionButton({ active: section.id === current }), className)}
      aria-current={section.id === current ? "true" : undefined}
      onClick={() => onSelect(section.id)}
    >
      <span>{section.label}</span>
      {section.dirty ? (
        <span className={changeDot()} title={t("bar.unsaved")}>
          <span className="sr-only">{t("bar.unsaved")}</span>
        </span>
      ) : null}
    </button>
  );

  return (
    <nav className={sectionsList()} aria-label={t("visual.sections")}>
      {sections.map((section) =>
        section.info === undefined ? (
          entry(section)
        ) : (
          <div key={section.id} className={sectionWithInfo()}>
            {entry(section, sectionWithInfoButton())}
            <InfoTooltip
              triggerLabel={section.info.trigger}
              description={section.info.description}
              points={section.info.points}
              trigger="click"
            />
          </div>
        )
      )}
    </nav>
  );
}
