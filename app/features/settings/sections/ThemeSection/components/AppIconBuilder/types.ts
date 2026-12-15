import type { AppIconField } from "@theme/contract";
import type { AppIconConfig, AppIconSection, AppIconSectionId, AppIconShape, AppIconSpot } from "@theme/app-icon";

import type { ThemeEditor } from "../../types";

export interface AppIconBuilderProps {
  editor: ThemeEditor;
}

export interface FieldCopy {
  label: string;
  hint: string;
}

export interface SectionCopy {
  name: string;
  sub: string;
}

export interface IconPreviewProps {
  config: AppIconConfig;
  shape: AppIconShape;
  spots: readonly AppIconSpot[];
  showSpots: boolean;
  selected: AppIconSectionId | null;
  onPick: (id: AppIconSectionId) => void;
}

export interface IconFieldRowProps {
  field: AppIconField;
  declared: string | undefined;
  config: AppIconConfig;
  off: boolean;
  changed: boolean;
  unsaved: boolean;
  onWrite: (name: string, value: string) => void;
  onReset: (name: string) => void;
}

export interface IconSectionProps {
  section: AppIconSection;
  index: number;
  open: boolean;
  selected: boolean;
  dirty: boolean;
  declared: ReadonlyMap<string, string>;
  config: AppIconConfig;
  changed: ReadonlySet<string>;
  unsaved: ReadonlySet<string>;
  onToggle: (id: AppIconSectionId) => void;
  onWrite: (name: string, value: string) => void;
  onReset: (name: string) => void;
  sectionRef: (id: AppIconSectionId, element: HTMLElement | null) => void;
}
