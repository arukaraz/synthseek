"use client";

import { Loader2, Trash2 } from "lucide-react";

import { Button } from "@components/ui/Button";
import { IconButton } from "@components/ui/IconButton";

import { ICON_DELETE_VARIANTS, LABELLED_DELETE_VARIANTS } from "./constants";
import type { DeleteButtonProps } from "./types";

export function DeleteButton(props: DeleteButtonProps) {
  const { label, onClick, disabled, className, title } = props;

  if (props.iconOnly) {
    return (
      <IconButton
        type="button"
        icon={Trash2}
        variant={ICON_DELETE_VARIANTS[props.shape ?? "chip"]}
        size={props.size ?? "sm"}
        animated={props.animated}
        aria-label={label}
        title={title}
        className={className}
        disabled={disabled}
        onClick={onClick}
      />
    );
  }

  return (
    <Button
      variant={LABELLED_DELETE_VARIANTS[props.shape ?? "ghost"]}
      size="sm"
      className={className}
      title={title}
      disabled={disabled}
      onClick={onClick}
    >
      {props.busy ? <Loader2 className="animate-spin" aria-hidden /> : <Trash2 aria-hidden />}
      {label}
    </Button>
  );
}
