import type { MouseEventHandler } from "react";

interface DeleteButtonBase {
  label: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  className?: string;
  title?: string;
}

export interface IconDeleteButtonProps extends DeleteButtonBase {
  iconOnly: true;
  shape?: "chip" | "ghost";
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

export interface LabelledDeleteButtonProps extends DeleteButtonBase {
  iconOnly?: false;
  shape?: "ghost" | "outline" | "solid";
  busy?: boolean;
}

export type DeleteButtonProps = IconDeleteButtonProps | LabelledDeleteButtonProps;
