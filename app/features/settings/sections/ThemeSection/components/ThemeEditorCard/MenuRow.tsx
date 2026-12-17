"use client";

import { useTranslation } from "react-i18next";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { useTapTrigger } from "@hooks/ui/useTapTrigger";

import { menuRow, menuRowControl, menuRowLabel } from "./styles";
import type { MenuRowProps } from "./types";

export function MenuRow({ label, tip, children }: MenuRowProps) {
  const { t } = useTranslation("themeEditor");
  const trigger = useTapTrigger();

  return (
    <div className={menuRow()}>
      <span className={menuRowLabel()}>
        {label}
        <InfoTooltip
          description={tip}
          triggerLabel={t("editor.about", { name: label })}
          trigger={trigger}
          side="bottom"
        />
      </span>
      <div className={menuRowControl()}>{children}</div>
    </div>
  );
}
