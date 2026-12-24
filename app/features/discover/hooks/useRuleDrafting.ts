import { useCallback, useState } from "react";

import type { RuleDrafting, RuleWrite } from "../components/WidgetWorkshop/PlaylistSteps/types";
import type { RuleDraft, RuleMode, RuleTarget, WidgetRule } from "../components/WidgetWorkshop/types";

export function useRuleDrafting(writeRules: (write: RuleWrite) => void): RuleDrafting {
  const [ruleDraft, setRuleDraft] = useState<RuleDraft | null>(null);

  const commitRule = useCallback(() => {
    if (!ruleDraft) return;
    const { target, rule } = ruleDraft;
    writeRules((list, mode) => ({
      mode,
      list:
        target.kind === "new" ? [...list, rule] : list.map((entry, index) => (index === target.index ? rule : entry)),
    }));
    setRuleDraft(null);
  }, [ruleDraft, writeRules]);

  const removeRule = useCallback(
    (index: number) => {
      setRuleDraft(null);
      writeRules((list, mode) => ({ mode, list: list.filter((_, position) => position !== index) }));
    },
    [writeRules]
  );

  const setRuleMode = useCallback((mode: RuleMode) => writeRules((list) => ({ mode, list })), [writeRules]);

  const clearRules = useCallback(() => {
    setRuleDraft(null);
    writeRules((_, mode) => ({ mode, list: [] }));
  }, [writeRules]);

  const openRule = useCallback((target: RuleTarget, rule: WidgetRule) => setRuleDraft({ target, rule }), []);
  const changeRule = useCallback(
    (rule: WidgetRule) => setRuleDraft((current) => (current ? { ...current, rule } : current)),
    []
  );
  const closeRule = useCallback(() => setRuleDraft(null), []);

  return { ruleDraft, openRule, changeRule, closeRule, commitRule, removeRule, clearRules, setRuleMode };
}
