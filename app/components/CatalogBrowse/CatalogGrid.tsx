"use client";

import { CatalogTile } from "./CatalogTile";
import { albumStateOf } from "./helpers";
import { grid } from "./styles";
import type { CatalogGridProps } from "./types";

export function CatalogGrid({ items, albumStates }: CatalogGridProps) {
  if (items.length === 0) return null;

  return (
    <div className={grid()}>
      {items.map((item) => (
        <CatalogTile key={item.id} item={item} albumState={albumStateOf(item, albumStates)} eager={false} wide />
      ))}
    </div>
  );
}
