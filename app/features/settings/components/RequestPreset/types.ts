import type { ReactNode } from "react";

import type {
  DownloadSourceKey,
  DownloadSourcesAvailability,
  RequestPreset,
  RequestSelection,
} from "@features/search/components/ConfigRequestModal/types";

export type PresetChoice = "follow" | "custom";

export type FollowedPresetCopy = "followServer" | "followLast" | "locked" | "memberFollow";

export interface PresetFitNoticeProps {
  preset: RequestPreset;
  copy: FollowedPresetCopy;
}

export interface RequestPresetDraft {
  choice: PresetChoice;
  selection: RequestSelection;
}

export interface RequestPresetEditorProps {
  value: RequestPresetDraft;
  onChange: (next: RequestPresetDraft) => void;
  base: RequestSelection;
  offered: DownloadSourceKey[];
  availability: DownloadSourcesAvailability | undefined;
  followLabel: string;
  customLabel: string;
  followSummary: ReactNode;
}

export interface RequestPresetCardProps {
  title: string;
  description: string;
  anchor: string;
  own: RequestPreset | null;
  seed: RequestPreset;
  followLabel: string;
  customLabel: string;
  followSummary: ReactNode;
  onSave: (preset: RequestPreset | null) => Promise<unknown>;
}
