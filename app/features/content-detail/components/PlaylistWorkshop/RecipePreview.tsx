"use client";

import { previewableDraft } from "@features/discover/components/WidgetWorkshop/helpers";
import { WorkshopPreview } from "@features/discover/components/WidgetWorkshop/WorkshopPreview";
import { useWidgetPreview } from "@hooks/api/queries/widgets/useWidgetPreview";

import { ignoreEvent } from "./helpers";
import { workshopScroll } from "./styles";
import type { RecipePreviewProps } from "./types";

export function RecipePreview({ draft, name, timeZone }: RecipePreviewProps) {
  const previewed = previewableDraft(draft, name);
  const preview = useWidgetPreview(previewed, timeZone);

  return (
    <div className={workshopScroll()}>
      <WorkshopPreview
        draft={previewed}
        result={preview.data}
        isLoading={preview.isLoading}
        isRefreshing={preview.isPlaceholderData}
        isError={preview.isError}
        onSizeChange={ignoreEvent}
      />
    </div>
  );
}
