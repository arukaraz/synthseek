"use client";

import { Dialog, DialogContent } from "@components/ui/Dialog";
import type { LocalTrackCandidate } from "@hooks/api/queries/library/types";
import { useState } from "react";

import { FindStep } from "./FindStep";
import { defaultLocalQuery } from "./helpers";
import { PickedStep } from "./PickedStep";
import { localDialog } from "./styles";
import type { LocalDialogProps } from "./types";

export function FindSongDialog({ item, onClose }: LocalDialogProps) {
  const [query, setQuery] = useState(() => defaultLocalQuery(item));
  const [picked, setPicked] = useState<LocalTrackCandidate | null>(null);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className={localDialog({ wide: picked === null })}>
        {picked === null ? (
          <FindStep item={item} query={query} onQueryChange={setQuery} onPick={setPicked} onClose={onClose} />
        ) : (
          <PickedStep item={item} picked={picked} onBack={() => setPicked(null)} onDone={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}
