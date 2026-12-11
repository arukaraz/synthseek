"use client";

import { useTranslation } from "react-i18next";

import { Notice } from "@components/ui/Notice";
import { useSystemStatus } from "@hooks/api/queries/useSystemStatus";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { formatBytes } from "@utils/formatters";

import { isDiskLowSpaceProblem } from "../../helpers";

export function DiskLowSpaceNotice() {
  const { t } = useTranslation("settings");
  const { isAdmin } = useAuthContext();
  const status = useSystemStatus(isAdmin);
  const lowFolders = (status.data?.problems ?? []).filter(isDiskLowSpaceProblem);

  return (
    <>
      {lowFolders.map((problem) => (
        <Notice
          key={problem.kind}
          variant="warning"
          title={t(`maintenance.systemStatus.problems.${problem.kind}.title`)}
        >
          {t("maintenance.disk.lowSpaceBody", { free: formatBytes(problem.freeBytes) })}
        </Notice>
      ))}
    </>
  );
}
