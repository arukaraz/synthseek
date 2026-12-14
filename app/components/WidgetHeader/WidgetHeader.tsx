"use client";

import { WidgetHeaderActionLink } from "./WidgetHeaderActionLink";
import { WidgetHeaderLead } from "./WidgetHeaderLead";
import { widgetHeaderAside, widgetHeaderRow } from "./styles";
import type { WidgetHeaderProps } from "./types";

export function WidgetHeader({ action, aside, ...lead }: WidgetHeaderProps) {
  return (
    <header className={widgetHeaderRow()}>
      <WidgetHeaderLead {...lead} />
      {aside ? <div className={widgetHeaderAside()}>{aside}</div> : null}
      {action ? <WidgetHeaderActionLink action={action} /> : null}
    </header>
  );
}
