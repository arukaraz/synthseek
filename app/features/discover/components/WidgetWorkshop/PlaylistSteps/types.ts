import type {
  HouseholdMember,
  PlaylistSetQuery,
  PlaylistSetWidgetResult,
  SetGrammar,
  SetSlot,
  WidgetGrammar,
} from "@hooks/api/queries/widgets/types";

import type { ruleListOf } from "../helpers";
import type { RuleChoice, RuleDraft, RuleMode, RuleTarget, WidgetRule } from "../types";

export type SetOrigin = SetSlot["origin"];
export type SetMix = PlaylistSetQuery["mix"];
export type SetRefresh = PlaylistSetQuery["refresh"];
export type SetOnRefresh = PlaylistSetQuery["onRefresh"];
export type SetOutside = PlaylistSetQuery["outside"];
export type SetParamKind = SetGrammar["origins"][number]["param"];
export type SetOriginGrammar = Pick<SetGrammar, "origins">;
export type SetNamingGrammar = SetOriginGrammar & { limits: Pick<SetGrammar["limits"], "nameMax"> };

export interface SetStepProps {
  set: PlaylistSetQuery;
  grammar: SetGrammar;
  onChange: (change: (set: PlaylistSetQuery) => PlaylistSetQuery) => void;
}

export interface SetResultStepProps extends SetStepProps {
  result: PlaylistSetWidgetResult | undefined;
}

export interface SlotRowProps extends SetResultStepProps {
  slot: SetSlot;
  index: number;
}

export type RuleWrite = (list: WidgetRule[], mode: RuleMode) => { list: WidgetRule[]; mode: RuleMode };

export interface RuleDrafting {
  ruleDraft: RuleDraft | null;
  openRule: (target: RuleTarget, rule: WidgetRule) => void;
  changeRule: (rule: WidgetRule) => void;
  closeRule: () => void;
  commitRule: () => void;
  removeRule: (index: number) => void;
  clearRules: () => void;
  setRuleMode: (mode: RuleMode) => void;
}

export interface SlotSourceProps {
  slot: SetSlot;
  grammar: SetGrammar;
  onChange: (change: (slot: SetSlot) => SetSlot) => void;
}

export type SetNeverList = NonNullable<PlaylistSetQuery["never"]>;

export interface SetNeverStepProps extends Pick<SetStepProps, "set" | "grammar" | "onChange"> {
  excludeSource: string | null;
}

export interface SetRefreshStepProps extends SetStepProps {
  nextAt: Date | string | null;
}

export interface SetOnRefreshStepProps extends SetStepProps {
  keepTailKey?: "set.keepVersionsTail" | "set.keepVersionsTailSingle";
}

export interface SetMixStepProps extends SetStepProps {
  single?: boolean;
}

export interface SetWhereStepProps {
  rules: ReturnType<typeof ruleListOf>;
  drafting: RuleDrafting;
  fields: readonly WidgetRule["field"][];
  limits: WidgetGrammar["limits"];
  people: readonly HouseholdMember[];
  playlists: readonly RuleChoice[];
  single?: boolean;
}

export interface SingleListStepsProps {
  set: PlaylistSetQuery;
  onChange: SetStepProps["onChange"];
  nextAt: Date | string | null;
  excludeSource: string | null;
}

export interface SlotParamProps {
  slot: SetSlot;
  kind: SetParamKind;
  grammar: SetGrammar;
  onChange: (param: string, label?: string) => void;
}

export interface PlaylistParamProps {
  label: string;
  slot: SetSlot;
  onChange: (param: string, label: string) => void;
}
