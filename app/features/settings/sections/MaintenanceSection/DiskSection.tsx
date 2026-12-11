"use client";

import { CatalogCard } from "./CatalogCard";
import { CoversCard } from "./CoversCard";
import { DatabaseCard } from "./DatabaseCard";
import { DiskLowSpaceNotice } from "./DiskLowSpaceNotice";
import { DiskUseCard } from "./DiskUseCard";
import { MaintenanceHeading } from "./MaintenanceHeading";
import { RecycleBinCard } from "./RecycleBinCard";
import { TemporaryFilesCard } from "./TemporaryFilesCard";

export function DiskSection() {
  return (
    <>
      <MaintenanceHeading surface="disk" />
      <DiskLowSpaceNotice />
      <DiskUseCard />
      <RecycleBinCard />
      <CoversCard />
      <CatalogCard />
      <TemporaryFilesCard />
      <DatabaseCard />
    </>
  );
}
