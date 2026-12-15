import { APP_ICON_OFF_WHEN } from "@theme/app-icon";
import type { AppIconConfig, AppIconShape, AppIconSpot } from "@theme/app-icon";
import { APP_ICON_FIELDS } from "@theme/contract";
import type { CSSProperties } from "react";

import { SHAPE_RADIUS } from "./constants";
import type { FieldCopy, SectionCopy } from "./types";

export function fieldCopyOf(copy: Record<string, FieldCopy>, name: string): FieldCopy {
  return Object.hasOwn(copy, name) ? copy[name] : { label: name, hint: "" };
}

export function optionLabelOf(copy: Record<string, Record<string, string>>, name: string, option: string): string {
  const labels = Object.hasOwn(copy, name) ? copy[name] : {};
  return Object.hasOwn(labels, option) ? labels[option] : option;
}

export function sectionCopyOf(copy: Record<string, SectionCopy>, id: string): SectionCopy {
  return Object.hasOwn(copy, id) ? copy[id] : { name: id, sub: "" };
}

const SWITCH_NAMES = [...APP_ICON_FIELDS.values()]
  .filter((field) => field.kind === "switch")
  .map((field) => field.name);

function switchOf(name: string): string | null {
  for (const prefix of SWITCH_NAMES) {
    if (name.startsWith(`${prefix}-`)) return prefix;
  }
  return null;
}

export function isFieldOff(name: string, config: AppIconConfig): boolean {
  const gate = switchOf(name);
  if (gate !== null && config[gate] !== true) return true;
  const rule = Object.hasOwn(APP_ICON_OFF_WHEN, name) ? APP_ICON_OFF_WHEN[name] : undefined;
  if (rule === undefined) return false;
  const value = config[rule.field];
  return typeof value === "string" && rule.values.includes(value);
}

export function spotPosition(spot: AppIconSpot): CSSProperties {
  return { left: `${spot.x}%`, top: `${spot.y}%` };
}

export function shapeRadius(shape: AppIconShape): string {
  return SHAPE_RADIUS[shape];
}
