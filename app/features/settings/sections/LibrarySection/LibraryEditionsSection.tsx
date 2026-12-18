"use client";

import { EditionChangesCard } from "./EditionChangesCard";
import { EditionsCard } from "./EditionsCard";

export function LibraryEditionsSection() {
  return (
    <>
      <EditionsCard />
      <EditionChangesCard />
    </>
  );
}
