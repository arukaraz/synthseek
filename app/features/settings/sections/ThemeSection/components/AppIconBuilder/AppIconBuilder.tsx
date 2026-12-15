"use client";

import {
  APP_ICON_SECTIONS,
  APP_ICON_SHAPES,
  changedIconNames,
  declaredIcon,
  iconConfigOf,
  iconSpots,
  iconTextOf,
  resetIconValue,
  sectionFields,
  setIconValue,
  unsavedIconNames,
} from "@theme/app-icon";
import type { AppIconSectionId, AppIconShape } from "@theme/app-icon";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { FadeScroll } from "@components/FadeScroll";
import { SegmentedControl } from "@components/ui/SegmentedControl";
import { Switch } from "@components/ui/Switch";
import { alignTopWithin, revealNearest } from "@utils/scroll-within";

import { DEFAULT_SECTION, DEFAULT_SHAPE } from "./constants";
import { IconPreview } from "./IconPreview";
import { IconSection } from "./IconSection";
import {
  accordion,
  builderFrame,
  builderLayout,
  formPreview,
  formPreviewLabel,
  formPreviewScroller,
  previewColumn,
  spotsLabel,
  spotsToggle,
} from "./styles";
import type { AppIconBuilderProps } from "./types";

export function AppIconBuilder({ editor }: AppIconBuilderProps) {
  const { t } = useTranslation("themeEditor");
  const spotsLabelId = useId();
  const [selected, setSelected] = useState<AppIconSectionId | null>(DEFAULT_SECTION);
  const [open, setOpen] = useState<readonly AppIconSectionId[]>([DEFAULT_SECTION]);
  const [shape, setShape] = useState<AppIconShape>(DEFAULT_SHAPE);
  const [showSpots, setShowSpots] = useState(true);
  const [pendingScroll, setPendingScroll] = useState<{ id: AppIconSectionId } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const sections = useRef(new Map<AppIconSectionId, HTMLElement>());

  const editorRef = useRef(editor);
  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  const write = useCallback((name: string, value: string) => {
    const current = editorRef.current;
    current.change(setIconValue(current.draft, name, value));
  }, []);
  const reset = useCallback((name: string) => {
    const current = editorRef.current;
    current.change(resetIconValue(current.draft, name));
  }, []);
  const sectionRef = useCallback((id: AppIconSectionId, element: HTMLElement | null) => {
    if (element === null) sections.current.delete(id);
    else sections.current.set(id, element);
  }, []);

  const { draft, saved, leftOut } = editor;
  const config = useMemo(() => iconConfigOf(draft, leftOut), [draft, leftOut]);
  const declared = useMemo(() => declaredIcon(iconTextOf(draft)), [draft]);
  const changed = useMemo(() => changedIconNames(draft), [draft]);
  const unsaved = useMemo(() => unsavedIconNames(draft, saved), [draft, saved]);
  const spots = useMemo(() => iconSpots(config), [config]);

  useEffect(() => {
    if (pendingScroll === null) return;
    const box = scroller.current;
    const element = sections.current.get(pendingScroll.id);
    if (box === null || element === undefined) return;
    alignTopWithin(element, box);
    revealNearest(box);
  }, [pendingScroll]);

  const pick = (id: AppIconSectionId) => {
    setSelected(id);
    setOpen([id]);
    setPendingScroll({ id });
  };
  const toggle = (id: AppIconSectionId) => {
    if (open.includes(id)) {
      setOpen(open.filter((other) => other !== id));
      if (selected === id) setSelected(null);
    } else {
      setOpen([...open, id]);
      setSelected(id);
    }
  };

  return (
    <div className={builderFrame()}>
      <div className={builderLayout()}>
        <div className={previewColumn()}>
          <IconPreview
            config={config}
            shape={shape}
            spots={spots}
            showSpots={showSpots}
            selected={selected}
            onPick={pick}
          />
          <div className={formPreview()}>
            <span className={formPreviewLabel()} aria-hidden>
              {t("appIcon.formPreview")}
            </span>
            <FadeScroll axis="x" className={formPreviewScroller()}>
              <SegmentedControl
                value={shape}
                ariaLabel={t("appIcon.formPreview")}
                options={APP_ICON_SHAPES.map((option) => ({ value: option, label: t(`appIcon.shapes.${option}`) }))}
                onChange={setShape}
              />
            </FadeScroll>
          </div>
          <div className={spotsToggle()}>
            <span id={spotsLabelId} className={spotsLabel()}>
              {t("appIcon.showSpots")}
            </span>
            <Switch checked={showSpots} aria-labelledby={spotsLabelId} onCheckedChange={setShowSpots} />
          </div>
        </div>
        <div ref={scroller} className={accordion()}>
          {APP_ICON_SECTIONS.map((section, index) => {
            const fields = sectionFields(section.id);
            return (
              <IconSection
                key={section.id}
                section={section}
                index={index}
                open={open.includes(section.id)}
                selected={selected === section.id}
                dirty={fields.some((name) => unsaved.has(name))}
                declared={declared}
                config={config}
                changed={changed}
                unsaved={unsaved}
                onToggle={toggle}
                onWrite={write}
                onReset={reset}
                sectionRef={sectionRef}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
