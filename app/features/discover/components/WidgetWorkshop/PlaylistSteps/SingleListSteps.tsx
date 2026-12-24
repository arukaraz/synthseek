"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { useLibraryPlaylists } from "@hooks/api/queries/library/useLibraryPlaylists";
import { useSetGrammar } from "@hooks/api/queries/widgets/useSetGrammar";
import { useWidgetGrammar } from "@hooks/api/queries/widgets/useWidgetGrammar";
import { useWidgetHousehold } from "@hooks/api/queries/widgets/useWidgetHousehold";

import { useRuleDrafting } from "../../../hooks/useRuleDrafting";
import { ruleListOf, rulesFrom } from "../helpers";
import { StepRow } from "../StepRow";
import { presetChip, readback, startFromLabel, startFromList, startFromRow, stepList } from "../styles";
import { ONE_LIST_CHIPS } from "./constants";
import { singleReadbackOf, withOrigin, withSlot } from "./helpers";
import { SetMixStep } from "./SetMixStep";
import { SetNeverStep } from "./SetNeverStep";
import { SetOnRefreshStep } from "./SetOnRefreshStep";
import { SetOutsideStep } from "./SetOutsideStep";
import { SetRefreshStep } from "./SetRefreshStep";
import { SetWhereStep } from "./SetWhereStep";
import { SlotSource } from "./SlotSource";
import { line } from "./styles";
import type { RuleWrite, SingleListStepsProps } from "./types";

export function SingleListSteps({ set, onChange, nextAt, excludeSource }: SingleListStepsProps) {
  const { t } = useTranslation("widgets");
  const { data: grammar } = useSetGrammar();
  const { data: widgetGrammar } = useWidgetGrammar();
  const { data: household } = useWidgetHousehold();
  const library = useLibraryPlaylists({}, true);
  const playlists = useMemo(
    () => (library.items ?? []).map((playlist) => ({ id: playlist.id, name: playlist.name })),
    [library.items]
  );
  const drafting = useRuleDrafting((write: RuleWrite) =>
    onChange((current) => {
      const { mode, list } = ruleListOf(current.rules);
      const next = write([...list], mode);
      return { ...current, rules: rulesFrom(next.mode, next.list) };
    })
  );
  const [slot] = set.slots;

  if (!grammar || !widgetGrammar || !slot) return null;

  const step = { set, grammar, onChange };
  const people = household ?? [];

  return (
    <>
      <div className={startFromRow()}>
        <span className={startFromLabel()}>{t("workshop.startFrom")}</span>
        <div className={line()}>
          <div className={startFromList()}>
            {ONE_LIST_CHIPS.map((origin) => (
              <button
                key={origin}
                type="button"
                className={presetChip()}
                onClick={() =>
                  onChange((current) => withSlot(current, slot.id, (entry) => withOrigin(entry, grammar, origin)))
                }
              >
                {t(`set.origins.${origin}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={stepList()}>
        <StepRow
          label={t("set.buildFrom")}
          info={
            <InfoTooltip
              title={t("set.buildFrom")}
              description={t("set.buildFromSingleHelp")}
              triggerLabel={t("set.buildFromHelpLabel")}
            />
          }
          flush
        >
          <div className={line()}>
            <SlotSource
              slot={slot}
              grammar={grammar}
              onChange={(change) => onChange((current) => withSlot(current, slot.id, change))}
            />
          </div>
        </StepRow>
        <SetWhereStep
          drafting={drafting}
          rules={ruleListOf(set.rules)}
          fields={grammar.ruleFields}
          limits={widgetGrammar.limits}
          people={people}
          playlists={playlists}
          single
        />
        <SetMixStep {...step} single />
        <SetRefreshStep {...step} nextAt={nextAt} />
        <SetOnRefreshStep {...step} keepTailKey="set.keepVersionsTailSingle" />
        <SetOutsideStep {...step} />
        <SetNeverStep {...step} excludeSource={excludeSource} />
      </div>
      <p className={readback()} aria-live="polite">
        {singleReadbackOf(set, people, playlists)}
      </p>
    </>
  );
}
