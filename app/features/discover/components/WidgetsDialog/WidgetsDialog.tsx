"use client";

import { AlertTriangle } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { ConfirmationModal } from "@components/ui/ConfirmationModal";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@components/ui/Dialog";
import { EmptyState } from "@components/ui/EmptyState";
import { InfoTooltip } from "@components/ui/InfoTooltip";
import { ModalActionBar } from "@components/ui/ModalActionBar";
import { SectionLoading } from "@components/ui/SectionLoading";
import { useMyWidgets } from "@hooks/api/queries/widgets/useMyWidgets";
import { useWidgetCatalog } from "@hooks/api/queries/widgets/useWidgetCatalog";
import { useWidgetGrammar } from "@hooks/api/queries/widgets/useWidgetGrammar";
import { useWidgetHousehold } from "@hooks/api/queries/widgets/useWidgetHousehold";
import { useWidgetPresets } from "@hooks/api/queries/widgets/useWidgetPresets";
import { useCountry } from "@modules/providers/CountryProvider";

import { useCustomizationDraft } from "../../hooks/useCustomizationDraft";
import { useGalleryWorkshop } from "../../hooks/useGalleryWorkshop";
import { DEFAULT_GALLERY_FILTERS } from "../WidgetGallery/constants";
import { ImportWidgetDialog } from "../WidgetGallery/ImportWidgetDialog";
import { galleryDialog, visuallyHidden } from "../WidgetGallery/styles";
import type { GalleryFilters, GalleryLeave } from "../WidgetGallery/types";
import { WidgetWorkshop } from "../WidgetWorkshop/WidgetWorkshop";
import { NO_BOARD_LISTS, NO_CUSTOM_WIDGETS } from "./constants";
import { dialogHeader, dialogPanel, dialogTitleRow } from "./styles";
import type { WidgetsDialogProps } from "./types";
import { WidgetsSection } from "./WidgetsSection";

export function WidgetsDialog({ opening, board, onClose }: WidgetsDialogProps) {
  const { t } = useTranslation(["discover", "widgets"]);
  const [filters, setFilters] = useState<GalleryFilters>(DEFAULT_GALLERY_FILTERS);
  const [discarding, setDiscarding] = useState(false);
  const [leaving, setLeaving] = useState<GalleryLeave | null>(null);
  const [importing, setImporting] = useState(false);
  const draft = useCustomizationDraft({
    lists: board?.lists ?? NO_BOARD_LISTS,
    custom: board?.custom ?? NO_CUSTOM_WIDGETS,
  });
  const gallery = useGalleryWorkshop(opening.target, opening.mode);
  const myWidgets = useMyWidgets();
  const catalog = useWidgetCatalog();
  const grammar = useWidgetGrammar();
  const presets = useWidgetPresets();
  const household = useWidgetHousehold();
  const { country } = useCountry();
  const headerRef = useRef<HTMLDivElement>(null);

  const workshopOpen = gallery.opening !== null;
  const targetId = opening.target?.kind === "custom" ? opening.target.widgetId : null;
  const targetMissing = myWidgets.data !== undefined && !myWidgets.data.some((widget) => widget.id === targetId);
  const failed = targetMissing || myWidgets.isError || catalog.isError || grammar.isError || presets.isError;
  const context =
    catalog.data && grammar.data && presets.data
      ? {
          catalog: catalog.data,
          grammar: grammar.data,
          presets: presets.data,
          country,
          people: household.data ?? [],
        }
      : null;

  const closeOrConfirm = () => {
    if (draft.dirty) setDiscarding(true);
    else onClose();
  };
  const requestClose = () => {
    if (workshopOpen && gallery.dirty) setLeaving("close");
    else if (workshopOpen) {
      gallery.back();
      closeOrConfirm();
    } else closeOrConfirm();
  };
  const leave = (kind: GalleryLeave) => {
    setLeaving(null);
    gallery.back();
    if (kind === "close") closeOrConfirm();
  };
  const requestBack = () => {
    if (!board) requestClose();
    else if (gallery.dirty) setLeaving("back");
    else gallery.back();
  };

  const Title = workshopOpen ? "h2" : DialogTitle;
  const Description = workshopOpen ? "p" : DialogDescription;
  const description = gallery.mode === "mine" ? t("widgets:mine.subtitle") : t("board.gallery.subtitle");

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) requestClose();
      }}
    >
      <DialogContent
        animation="panel"
        className={galleryDialog({ workshop: true })}
        onOpenAutoFocus={(event) => {
          if (!board) return;
          event.preventDefault();
          headerRef.current?.focus();
        }}
      >
        {gallery.opening && context ? (
          <WidgetWorkshop
            opening={gallery.opening}
            context={context}
            onLeave={requestBack}
            onDirtyChange={gallery.setDirty}
            onSaved={(name) => {
              toast.success(t("widgets:mine.saved", { name }));
              if (board) gallery.back();
              else onClose();
            }}
          />
        ) : null}
        {board && workshopOpen && !context ? (
          <>
            <DialogTitle className={visuallyHidden()}>{t("widgets:workshop.newTitle")}</DialogTitle>
            <SectionLoading />
          </>
        ) : null}
        {!board && !(gallery.opening && context) ? (
          <>
            <DialogTitle className={visuallyHidden()}>{t("widgets:workshop.editDialog.title")}</DialogTitle>
            <DialogDescription className={visuallyHidden()}>
              {t("widgets:workshop.editDialog.description")}
            </DialogDescription>
            {failed ? (
              <EmptyState
                icon={AlertTriangle}
                title={t("widgets:workshop.editDialog.failedTitle")}
                description={t("widgets:workshop.editDialog.failedDescription")}
              />
            ) : (
              <SectionLoading />
            )}
          </>
        ) : null}
        {board ? (
          <div hidden={workshopOpen} className={dialogPanel()}>
            <div ref={headerRef} tabIndex={-1} className={dialogHeader()}>
              <div className={dialogTitleRow()}>
                <Title>{t("widgets:board.widgetsDialog.title")}</Title>
                <InfoTooltip description={description} side="bottom" align="start" />
                <Description className={visuallyHidden()}>{description}</Description>
              </div>
            </div>
            <WidgetsSection
              draft={draft}
              gallery={gallery}
              filters={filters}
              onFiltersChange={setFilters}
              onImport={() => setImporting(true)}
              onWidgetDeleted={board.onWidgetDeleted}
              customAddHidden={board.customAddHidden}
            />
            <ModalActionBar
              cancel={{ label: t("board.arrange.cancel"), onClick: requestClose }}
              save={{
                label: t("board.arrange.save"),
                onClick: () => board.onSave({ lists: draft.rearranged ? draft.draft : null, appearance: null }),
                disabled: !draft.dirty,
              }}
            />
          </div>
        ) : null}
        <ConfirmationModal
          isOpen={discarding}
          onClose={() => setDiscarding(false)}
          onConfirm={() => {
            setDiscarding(false);
            onClose();
          }}
          title={t("board.arrange.discard.title")}
          message={t("board.arrange.discard.message")}
          confirmText={t("board.arrange.discard.confirm")}
          cancelText={t("board.arrange.discard.keep")}
          variant="warning"
        />
        <ConfirmationModal
          isOpen={leaving !== null}
          onClose={() => setLeaving(null)}
          onConfirm={() => {
            if (leaving) leave(leaving);
          }}
          title={t("widgets:workshop.discard.title")}
          message={t("widgets:workshop.discard.message")}
          confirmText={t("widgets:workshop.discard.confirm")}
          cancelText={t("widgets:workshop.discard.keep")}
          variant="warning"
        />
        <ImportWidgetDialog
          open={importing}
          onClose={() => setImporting(false)}
          onImported={(widgetDraft) => {
            setImporting(false);
            gallery.open(widgetDraft, null, "mine");
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
