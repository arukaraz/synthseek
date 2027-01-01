import type { PlaylistVisibility } from "@api/__generated__/types";
import type { VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import type { HTMLInputAutoCompleteAttribute, KeyboardEvent, ReactNode } from "react";
import type { attentionDot, fieldRow, pill } from "../styles";
import type { JobSummary } from "../types";

export type AttentionDotProps = VariantProps<typeof attentionDot>;

export interface JobRowProps {
  job: JobSummary;
}

export interface ChipsInputProps {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}

export interface VisibilityChoiceProps {
  value: PlaylistVisibility;
  disabled: boolean;
  ariaLabel: string;
  onChange: (next: PlaylistVisibility) => void;
}

export interface EngineRowProps {
  label: string;
  labelTrailing?: ReactNode;
  description?: string;
  control: ReactNode;
  anchor?: string;
}

export interface SettingsTabItem {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  attention?: boolean;
}

export interface SettingsTabsProps {
  items: ReadonlyArray<SettingsTabItem>;
  ariaLabel: string;
}

export interface ListManagerProps {
  value: string[];
  onChange: (next: string[]) => void;
  addPlaceholder?: string;
  filterPlaceholder?: string;
  emptyLabel?: string;
  countLabel?: (count: number) => string;
  helper?: ReactNode;
  disabled?: boolean;
}

export interface PillProps extends VariantProps<typeof pill> {
  children: ReactNode;
}

export interface ResetDefaultsButtonProps {
  onReset: () => void;
  disabled?: boolean;
}

export interface SaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  saveDisabled?: boolean;
  onSave: () => unknown;
  onCancel: () => void;
}

export interface SettingsCardProps {
  title: string;
  titleTrailing?: ReactNode;
  optional?: boolean;
  description?: string;
  trailing?: ReactNode;
  anchor?: string;
  className?: string;
  children: ReactNode;
}

export interface SettingsFieldProps {
  label: string;
  anchor?: string;
  labelTrailing?: ReactNode;
  htmlFor?: string;
  helper?: ReactNode;
  className?: string;
  contentSpacing?: VariantProps<typeof fieldRow>["spacing"];
  children: ReactNode;
}

export interface SettingsNumberInputProps {
  value: number;
  onChange: (next: number) => void;
  onSettled?: (settled: number) => void;
  min?: number;
  max?: number;
  step?: number;
  inputMode?: "numeric" | "decimal";
  suffix?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  ariaLabel?: string;
}

export interface TypedNumber {
  text: string;
  value: number;
}

export interface SettingsPageHeaderProps {
  title: string;
  description?: string;
}

export interface SettingsPagePlaceholderProps {
  title: string;
  message?: string;
}

export type SecretSource = { kind: "typed" } | { kind: "stored"; reveal: () => Promise<string> };

export interface SettingsSecretInputProps {
  value: string;
  onChange: (next: string) => void;
  source: SecretSource;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  autoComplete?: HTMLInputAutoCompleteAttribute;
}

export interface SettingsTextInputProps {
  value: string;
  onChange?: (next: string) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  type?: "text" | "email" | "url";
  id?: string;
  ariaLabel?: string;
  autoComplete?: HTMLInputAutoCompleteAttribute;
}

export type ChipsKeyboardEvent = KeyboardEvent<HTMLInputElement>;
