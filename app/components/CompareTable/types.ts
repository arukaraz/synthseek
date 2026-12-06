import type { ReactNode } from "react";

export interface DiffToken {
  text: string;
  changed: boolean;
}

export interface WordDiff {
  requested: DiffToken[];
  found: DiffToken[];
  differs: boolean;
}

export interface CompareTableProps {
  caption: string;
  leftHeading: string;
  rightHeading: string | null;
  children: ReactNode;
}

export interface CompareRowProps {
  label: string;
  requested: ReactNode;
  found: ReactNode;
  differs: boolean;
}

export interface CompareFactRowProps {
  label: string;
  value: ReactNode;
}

export interface SimilarityMeterProps {
  label: string;
  score: number;
  caption: string;
}

export interface DiffTextProps {
  tokens: DiffToken[];
  side: "requested" | "found";
}
