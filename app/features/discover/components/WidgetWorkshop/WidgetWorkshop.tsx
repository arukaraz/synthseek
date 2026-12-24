"use client";

import { ChevronLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { DialogDescription, DialogTitle } from "@components/ui/Dialog";
import { ModalActionBar } from "@components/ui/ModalActionBar";
import { useWidgetPreview } from "@hooks/api/queries/widgets/useWidgetPreview";
import { browserTimeZone } from "@utils/time-zone";

import { useWidgetWorkshop } from "../../hooks/useWidgetWorkshop";
import { useWorkshopSave } from "../../hooks/useWorkshopSave";
import { DetailsSection } from "./DetailsSection";
import { previewableDraft, previewIsRefreshing } from "./helpers";
import { LookSection } from "./LookSection";
import { PlaylistChoice } from "./PlaylistChoice";
import { QuerySection } from "./QuerySection";
import {
  workshopAside,
  workshopForm,
  workshopHeader,
  workshopHeading,
  workshopLayout,
  workshopRoot,
  workshopScroll,
  workshopSubtitle,
  workshopTitle,
} from "./styles";
import type { WidgetWorkshopProps } from "./types";
import { WorkshopPreview } from "./WorkshopPreview";

export function WidgetWorkshop({ opening, context, onLeave, onDirtyChange, onSaved }: WidgetWorkshopProps) {
  const { t } = useTranslation("widgets");
  const workshop = useWidgetWorkshop(opening, context);
  const [timeZone] = useState(browserTimeZone);
  const preview = useWidgetPreview(previewableDraft(workshop.previewDraft, t("workshop.newTitle")), timeZone);
  const save = useWorkshopSave(workshop, timeZone, onSaved);
  const { draft, dirty, widgetId, playlistable } = workshop;
  const { customizing } = opening;
  const title = widgetId
    ? t("workshop.editTitle", { name: draft.meta.name })
    : customizing
      ? t("workshop.customizeTitle", { name: customizing })
      : t("workshop.newTitle");
  const saveLabel = widgetId ? t("workshop.saveChanges") : t("workshop.saveToMine");

  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  return (
    <div className={workshopRoot()}>
      <div className={workshopHeader()}>
        <Button variant="ghost" size="sm" onClick={onLeave}>
          <ChevronLeft />
          {t("workshop.back")}
        </Button>
        <div className={workshopHeading()}>
          <DialogTitle className={workshopTitle()}>{title}</DialogTitle>
          {customizing ? (
            <DialogDescription className={workshopSubtitle()}>{t("workshop.customizeHint")}</DialogDescription>
          ) : null}
        </div>
      </div>
      <div className={workshopScroll()}>
        <div className={workshopLayout()}>
          <aside className={workshopAside()} aria-label={t("workshop.preview")}>
            <WorkshopPreview
              draft={draft}
              result={preview.data}
              isLoading={preview.isLoading}
              isRefreshing={previewIsRefreshing({
                draft,
                previewDraft: workshop.previewDraft,
                isPlaceholderData: preview.isPlaceholderData,
                isFetching: preview.isFetching,
              })}
              isError={preview.isError}
              onSizeChange={workshop.setSize}
            />
          </aside>
          <div className={workshopForm()}>
            <QuerySection workshop={workshop} context={context} preview={preview.data} />
            <LookSection workshop={workshop} context={context} />
            <DetailsSection workshop={workshop} context={context} />
          </div>
        </div>
      </div>
      <ModalActionBar
        choice={playlistable ? <PlaylistChoice workshop={workshop} /> : undefined}
        cancel={{ label: t("workshop.cancel"), onClick: onLeave }}
        save={{
          label: save.pending ? t("workshop.saving") : saveLabel,
          onClick: save.save,
          disabled: !save.ready || save.pending,
        }}
      />
    </div>
  );
}
