"use client";

import { useId } from "react";

import { Switch } from "@components/ui/Switch";

import { hintText, switchRow, switchRowCopy, switchRowTitle } from "../styles";
import type { KindSwitchRowProps } from "./types";

export function KindSwitchRow({ label, description, checked, onChange }: KindSwitchRowProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <div className={switchRow()}>
      <span className={switchRowCopy()}>
        <span id={titleId} className={switchRowTitle()}>
          {label}
        </span>
        <span id={descriptionId} className={hintText()}>
          {description}
        </span>
      </span>
      <Switch checked={checked} onCheckedChange={onChange} aria-labelledby={titleId} aria-describedby={descriptionId} />
    </div>
  );
}
