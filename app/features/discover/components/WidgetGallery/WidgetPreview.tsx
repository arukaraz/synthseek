"use client";

import { useTranslation } from "react-i18next";

import { BOARD_WIDGETS } from "../ExploreBoard/constants";
import { previewFrame } from "./helpers";
import { ScaledPreview } from "./ScaledPreview";
import type { WidgetPreviewProps } from "./types";

export function WidgetPreview({ widget }: WidgetPreviewProps) {
  const { t } = useTranslation("discover");
  const definition = BOARD_WIDGETS[widget];
  const Widget = definition.component;

  return (
    <ScaledPreview frame={previewFrame(widget)}>
      <Widget
        builtin={widget}
        title={t(definition.titleKey)}
        preview
        size={definition.defaultSize}
        info=""
        provider={definition.provider}
      />
    </ScaledPreview>
  );
}
