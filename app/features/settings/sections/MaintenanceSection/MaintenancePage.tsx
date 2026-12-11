"use client";

import { settingsCard } from "../../styles";
import { MaintenanceHeading } from "./MaintenanceHeading";
import type { MaintenancePageProps } from "./types";

export function MaintenancePage({ surface, descriptionAsTooltip = false, children }: MaintenancePageProps) {
  return (
    <>
      <MaintenanceHeading surface={surface} descriptionAsTooltip={descriptionAsTooltip} />
      <div className={settingsCard()}>{children}</div>
    </>
  );
}
