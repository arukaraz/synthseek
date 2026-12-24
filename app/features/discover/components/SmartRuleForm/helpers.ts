import type { SmartRuleInput } from "@hooks/api/queries/playlists/types";
import type { WidgetDraft } from "@hooks/api/queries/widgets/types";

import { NEW_WIDGET_DRAFT } from "../../constants";

export function ruleDraftOf(rule: SmartRuleInput, playlistId: string, name: string): WidgetDraft {
  return {
    ...NEW_WIDGET_DRAFT,
    meta: { ...NEW_WIDGET_DRAFT.meta, name, icon: "list-music" },
    query: rule.query,
    playlist: { refresh: rule.refresh, playlistId },
  };
}

export function ruleOfDraft(draft: WidgetDraft, timeZone: string): SmartRuleInput | null {
  return draft.query.type === "recipe" && draft.playlist
    ? { refresh: draft.playlist.refresh, timeZone, query: draft.query }
    : null;
}
