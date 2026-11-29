"use client";

import { Dialog, DialogContent } from "@components/ui/Dialog";

import { LinkImportPanel } from "./components/LinkImportPanel";
import { modalContent } from "./styles";
import type { PlaylistLinkImportModalProps } from "./types";

export function PlaylistLinkImportModal({ source, open, onOpenChange }: PlaylistLinkImportModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={modalContent()}>
        <LinkImportPanel source={source} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
