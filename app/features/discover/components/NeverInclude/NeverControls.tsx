"use client";

import { useState } from "react";

import { CopyFromMenu } from "./CopyFromMenu";
import { mergedNever, withNever, withoutNever } from "./helpers";
import { NeverKindMenu } from "./NeverKindMenu";
import { NeverRating } from "./NeverRating";
import { NeverSearch } from "./NeverSearch";
import { NeverTags } from "./NeverTags";
import { controlsRoot, controlsRow, copySlot, searchSlot } from "./styles";
import type { NeverControlsProps, NeverEntry, NeverKind } from "./types";

export function NeverControls({ never, limits, excludeSource, onChange }: NeverControlsProps) {
  const [kind, setKind] = useState<NeverKind>("artist");
  const add = (entry: NeverEntry) => onChange(withNever(never, entry, limits.neverMax));

  return (
    <div className={controlsRoot()}>
      <div className={controlsRow({ rating: kind === "rating" })}>
        <NeverKindMenu kind={kind} onChange={setKind} />
        <div className={searchSlot({ rating: kind === "rating" })}>
          {kind === "rating" ? (
            <NeverRating never={never} max={limits.neverRatingMax} onAdd={add} />
          ) : (
            <NeverSearch key={kind} kind={kind} never={never} onAdd={add} />
          )}
        </div>
        <div className={copySlot({ rating: kind === "rating" })}>
          <CopyFromMenu
            excludeSource={excludeSource}
            onCopy={(source) => onChange(mergedNever(never, source, limits.neverMax))}
          />
        </div>
      </div>
      <NeverTags never={never} onRemove={(entry) => onChange(withoutNever(never, entry))} />
    </div>
  );
}
