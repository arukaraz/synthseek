"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { gradientOverlay } from "@theme/utilities/styles";
import { cn } from "@utils/cn";
import { X } from "lucide-react";
import { type HTMLAttributes, use, useState } from "react";
import { useTranslation } from "react-i18next";
import { RemoveScrollBar } from "react-remove-scroll-bar";
import { CloseOnBack } from "../CloseOnBack";
import { closeButton, dialogOverlay } from "../styles";
import { DialogCloseShownContext, DialogStateContext } from "./context";
import { keepOpenForCompanions } from "./helpers";
import { dialogContent, dialogFrame, dialogHeader, dialogLayer } from "./styles";
import type {
  DialogContentProps,
  DialogDescriptionProps,
  DialogOverlayProps,
  DialogProps,
  DialogSurfaceProps,
  DialogTitleProps,
} from "./types";
import { useOpenerFocus } from "./useOpenerFocus";

export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogPortal = DialogPrimitive.Portal;
export const DialogClose = DialogPrimitive.Close;

export function Dialog({ open: openProp, defaultOpen = false, onOpenChange, modal = true, ...props }: DialogProps) {
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const changeOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  return (
    <DialogStateContext value={{ open, modal }}>
      <DialogPrimitive.Root open={open} onOpenChange={changeOpen} modal={modal} {...props} />
    </DialogStateContext>
  );
}

export function DialogOverlay({ className, ref, ...props }: DialogOverlayProps) {
  const { open, modal } = use(DialogStateContext);
  if (!modal) return null;
  return (
    <>
      <RemoveScrollBar />
      <div ref={ref} data-state={open ? "open" : "closed"} className={cn(dialogOverlay(), className)} {...props} />
    </>
  );
}

export function DialogContent({
  className,
  children,
  ref,
  showClose = true,
  animation,
  overlayClassName,
  onInteractOutside,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: DialogContentProps) {
  const { t } = useTranslation("components");
  const openerFocus = useOpenerFocus(onOpenAutoFocus, onCloseAutoFocus);
  return (
    <DialogPortal>
      <DialogOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        ref={ref}
        data-part="dialog"
        className={cn(dialogContent({ animation }), dialogLayer(), className)}
        onInteractOutside={keepOpenForCompanions(onInteractOutside)}
        onOpenAutoFocus={openerFocus.onOpenAutoFocus}
        onCloseAutoFocus={openerFocus.onCloseAutoFocus}
        {...props}
      >
        <CloseOnBack />
        <div className={gradientOverlay({ direction: "toBr", intensity: "mixed", rounded: "2xl" })} />

        <DialogCloseShownContext value={showClose}>
          <div className={dialogFrame()}>{children}</div>
        </DialogCloseShownContext>

        {showClose && (
          <DialogPrimitive.Close className={closeButton()}>
            <X className="relative size-4" />
            <span className="sr-only">{t("dialog.close", { defaultValue: "Close" })}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

export function DialogSurface({
  className,
  children,
  ref,
  onInteractOutside,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: DialogSurfaceProps) {
  const openerFocus = useOpenerFocus(onOpenAutoFocus, onCloseAutoFocus);
  return (
    <DialogPortal>
      <DialogPrimitive.Content
        ref={ref}
        data-part="dialog"
        className={cn(dialogLayer(), className)}
        onInteractOutside={keepOpenForCompanions(onInteractOutside)}
        onOpenAutoFocus={openerFocus.onOpenAutoFocus}
        onCloseAutoFocus={openerFocus.onCloseAutoFocus}
        {...props}
      >
        <CloseOnBack />
        {children}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

export function DialogHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const closeShown = use(DialogCloseShownContext);
  return <div className={cn(dialogHeader({ closeShown }), className)} {...props} />;
}

export function DialogFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className)} {...props} />;
}

export function DialogTitle({ className, ref, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      ref={ref}
      className={cn("text-fg text-lg leading-none font-bold tracking-tight", className)}
      {...props}
    />
  );
}

export function DialogDescription({ className, ref, ...props }: DialogDescriptionProps) {
  return <DialogPrimitive.Description ref={ref} className={cn("text-fg/60 text-sm", className)} {...props} />;
}
