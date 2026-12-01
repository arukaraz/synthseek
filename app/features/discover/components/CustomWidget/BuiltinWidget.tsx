"use client";

import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { WidgetFrame } from "@components/WidgetFrame";
import { builtinWidgetInput } from "@hooks/api/queries/widgets/helpers";
import { useBuiltinWidgetData } from "@hooks/api/queries/widgets/useBuiltinWidgetData";
import { useWidgetPresets } from "@hooks/api/queries/widgets/useWidgetPresets";
import { browserTimeZone } from "@utils/time-zone";

import type { BuiltinWidgetProps } from "../ExploreBoard/types";
import { presetFor } from "../WidgetGallery/helpers";
import { FALLBACK_WIDGET_ICON } from "./constants";
import { CustomWidgetContent } from "./CustomWidgetContent";

export function BuiltinWidget({ builtin, title, preview, size, info }: BuiltinWidgetProps) {
  const { t } = useTranslation("discover");
  const titleId = useId();
  const [timeZone] = useState(browserTimeZone);
  const presets = useWidgetPresets();
  const data = useBuiltinWidgetData(builtin, timeZone);
  const preset = presetFor(presets.data, builtin);

  if (!preset) {
    return (
      <WidgetFrame
        icon={FALLBACK_WIDGET_ICON}
        title={title}
        subtitle=""
        info={info}
        titleId={titleId}
        loading={presets.isLoading}
        note={t("board.loadError")}
      >
        {null}
      </WidgetFrame>
    );
  }

  return (
    <CustomWidgetContent
      widget={preset.draft}
      size={size}
      result={data.data}
      isLoading={data.isLoading}
      isError={data.isError}
      title={title}
      info={info}
      discards={!preview}
      dataInput={preview ? null : builtinWidgetInput(builtin, timeZone)}
    />
  );
}
