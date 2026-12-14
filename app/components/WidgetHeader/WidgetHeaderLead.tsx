"use client";

import { InfoTooltip } from "@components/ui/InfoTooltip";

import {
  widgetHeaderIcon,
  widgetHeaderInfo,
  widgetHeaderLead,
  widgetHeaderSubtitle,
  widgetHeaderTitle,
  widgetHeaderTitleLine,
  widgetHeaderTitleStack,
} from "./styles";
import type { WidgetHeaderLeadProps } from "./types";

export function WidgetHeaderLead({
  icon: Icon,
  title,
  subtitle,
  headingLevel = "h2",
  titleId,
  info,
}: WidgetHeaderLeadProps) {
  const Heading = headingLevel;

  return (
    <div className={widgetHeaderLead()}>
      {Icon ? (
        <span className={widgetHeaderIcon()} aria-hidden>
          <Icon className="size-4" />
        </span>
      ) : null}
      <div className={widgetHeaderTitleStack()}>
        <div className={widgetHeaderTitleLine()}>
          <Heading id={titleId} className={widgetHeaderTitle()} data-part="widget-title">
            {title}
          </Heading>
          {info ? <InfoTooltip title={title} description={info} className={widgetHeaderInfo()} /> : null}
        </div>
        <p className={widgetHeaderSubtitle()}>{subtitle}</p>
      </div>
    </div>
  );
}
