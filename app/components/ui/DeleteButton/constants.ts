import type { ButtonProps } from "@components/ui/Button";
import type { IconButtonProps } from "@components/ui/IconButton";

import type { IconDeleteButtonProps, LabelledDeleteButtonProps } from "./types";

export const ICON_DELETE_VARIANTS: Record<NonNullable<IconDeleteButtonProps["shape"]>, IconButtonProps["variant"]> = {
  chip: "red",
  ghost: "ghostRed",
};

export const LABELLED_DELETE_VARIANTS: Record<
  NonNullable<LabelledDeleteButtonProps["shape"]>,
  ButtonProps["variant"]
> = {
  ghost: "destructiveGhost",
  outline: "destructiveOutline",
  solid: "destructive",
};
