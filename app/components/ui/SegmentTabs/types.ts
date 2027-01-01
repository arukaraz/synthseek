import type { ReactNode } from "react";

export interface SegmentTabItem<TValue extends string> {
  value: TValue;
  label: string;
  count?: number;
  attention?: ReactNode;
}

export interface SegmentTabsProps<TValue extends string> {
  items: SegmentTabItem<TValue>[];
  value: TValue;
  onValueChange: (value: TValue) => void;
  layoutId: string;
  ariaLabel: string;
  className?: string;
}
