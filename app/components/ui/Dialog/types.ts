import type * as DialogPrimitive from "@radix-ui/react-dialog";
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import type { dialogContent } from "./styles";

export type DialogProps = ComponentProps<typeof DialogPrimitive.Root>;
export interface DialogState {
  open: boolean;
  modal: boolean;
}
export type DialogOverlayProps = ComponentProps<"div">;
export type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof dialogContent> & {
    showClose?: boolean;
    overlayClassName?: string;
  };
export type DialogSurfaceProps = ComponentProps<typeof DialogPrimitive.Content>;
export type DialogOutsideHandler = NonNullable<DialogSurfaceProps["onInteractOutside"]>;
export type DialogAutoFocusHandler = NonNullable<DialogSurfaceProps["onOpenAutoFocus"]>;
export interface DialogOpenerFocus {
  onOpenAutoFocus: DialogAutoFocusHandler;
  onCloseAutoFocus: DialogAutoFocusHandler;
}
export type DialogTitleProps = ComponentProps<typeof DialogPrimitive.Title>;
export type DialogDescriptionProps = ComponentProps<typeof DialogPrimitive.Description>;
