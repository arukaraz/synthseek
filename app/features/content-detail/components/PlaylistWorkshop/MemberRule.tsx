"use client";

import { Button } from "@components/ui/Button";
import { InfoTooltip } from "@components/ui/InfoTooltip";
import { EMPTY_NEVER } from "@features/discover/components/NeverInclude/constants";
import { WidgetsDialog } from "@features/discover/components/WidgetsDialog/WidgetsDialog";
import { SlotSource } from "@features/discover/components/WidgetWorkshop/PlaylistSteps/SlotSource";
import { useNeverLabels } from "@features/discover/hooks/useNeverLabels";
import { useSetGrammar } from "@hooks/api/queries/widgets/useSetGrammar";
import { useWidgetHousehold } from "@hooks/api/queries/widgets/useWidgetHousehold";
import { LayoutGrid } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { memberSummary } from "./helpers";
import {
  memberBanner,
  memberBannerText,
  memberBannerTitle,
  memberHeading,
  memberRow,
  memberRows,
  memberSection,
  memberTerm,
  memberValue,
  previewBarActions,
  ruleForm,
  actionButton,
  versionName,
  workshopScroll,
} from "./styles";
import type { MemberRuleProps } from "./types";

export function MemberRule({ playlistName, member, slot, onSlotChange }: MemberRuleProps) {
  const { t } = useTranslation("contentDetail");
  const { data: grammar } = useSetGrammar();
  const { data: people } = useWidgetHousehold();
  const labelOf = useNeverLabels(member.set.never ?? EMPTY_NEVER);
  const [editing, setEditing] = useState(false);
  const count = member.listCount;
  const name = member.widgetName;

  return (
    <div className={workshopScroll()}>
      <div className={ruleForm()}>
        <div className={memberBanner()}>
          <p className={memberBannerTitle()}>{t("workshop.member.banner", { count, name })}</p>
          <p className={memberBannerText()}>{t("workshop.member.bannerHelp", { count })}</p>
        </div>

        <section className={memberSection()}>
          <div className={memberHeading()}>
            <h3 className={versionName()}>{t("workshop.member.thisList")}</h3>
            <InfoTooltip description={t("workshop.member.thisListHelp", { name: playlistName })} />
          </div>
          {grammar ? (
            <div className={memberRow()}>
              <SlotSource slot={slot} grammar={grammar} onChange={onSlotChange} />
            </div>
          ) : null}
        </section>

        <section className={memberSection()}>
          <div className={memberHeading()}>
            <h3 className={versionName()}>{t("workshop.member.shared", { count, name })}</h3>
            <InfoTooltip description={t("workshop.member.sharedHelp", { count })} />
          </div>
          <dl className={memberRows()}>
            {memberSummary(member, people ?? [], labelOf).map((row) => (
              <div key={row.label} className={memberRow()}>
                <dt className={memberTerm()}>{row.label}</dt>
                <dd className={memberValue()}>{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className={previewBarActions()}>
            <Button type="button" variant="secondary" className={actionButton()} onClick={() => setEditing(true)}>
              <LayoutGrid className="size-4" aria-hidden />
              {t("workshop.member.edit", { name })}
            </Button>
          </div>
        </section>
      </div>
      {editing ? (
        <WidgetsDialog
          opening={{ target: { kind: "custom", widgetId: member.widgetId } }}
          board={null}
          onClose={() => setEditing(false)}
        />
      ) : null}
    </div>
  );
}
