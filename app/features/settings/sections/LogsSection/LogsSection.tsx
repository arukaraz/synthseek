"use client";

import { LogExportCard } from "./LogExportCard";
import { LogsConfigurationCard } from "./LogsConfigurationCard";
import { LogViewerCard } from "./LogViewerCard";

export function LogsSection() {
  return (
    <>
      <LogViewerCard />
      <LogExportCard />
      <LogsConfigurationCard />
    </>
  );
}
