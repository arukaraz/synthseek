import type { ReactNode } from "react";

import type { WantedTiming } from "../../../types";

export type RetryInterval = WantedTiming["download"][number];

export type RetryUnit = RetryInterval["unit"];

export type NotFoundTiming = WantedTiming["notFound"];

export type ReleaseAge = keyof NotFoundTiming;

export interface WantedTimingSectionProps {
  timing: WantedTiming;
  onChange: (next: WantedTiming) => void;
  disabled: boolean;
  isSaving: boolean;
}

export interface TimingGroupProps {
  title: string;
  description: string;
  children: ReactNode;
}

export interface TimingRowProps {
  label: string;
  hint?: string | null;
  control: ReactNode;
  remove?: ReactNode;
}

export interface IntervalInputProps {
  value: RetryInterval;
  onChange: (next: RetryInterval) => void;
  onSettled?: (next: RetryInterval) => void;
  label: string;
  disabled: boolean;
}

export interface RetryRowsProps {
  steps: RetryInterval[];
  defaults: RetryInterval[];
  group: string;
  onChange: (next: RetryInterval[]) => void;
  disabled: boolean;
}
