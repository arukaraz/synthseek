"use client";

import { AudioAnalysisCard } from "./AudioAnalysisCard";
import { CoverArtCard } from "./CoverArtCard";
import { EditionChangesCard } from "./EditionChangesCard";
import { EditionsCard } from "./EditionsCard";
import { LibraryScanCard } from "./LibraryScanCard";

export function LibraryScanSection() {
  return (
    <>
      <LibraryScanCard />
      <CoverArtCard />
      <EditionsCard />
      <EditionChangesCard />
      <AudioAnalysisCard />
    </>
  );
}
