import { useCallback, useMemo, useState } from "react";

import type { BoardSize } from "@hooks/api/queries/board/types";
import type {
  PlaylistSetQuery,
  RecipeQuery,
  RecapPeriod,
  WidgetAccent,
  WidgetAction,
  WidgetBlock,
  WidgetDraft,
  WidgetIcon,
  WidgetPreset,
  WidgetQuery,
} from "@hooks/api/queries/widgets/types";
import { useSetGrammar } from "@hooks/api/queries/widgets/useSetGrammar";
import { useDebounce } from "@hooks/ui/useDebounce";

import { browserTimeZone } from "@utils/time-zone";

import {
  PLAYLIST_SET_ACTION,
  PLAYLIST_SET_ACTIONS,
  PLAYLIST_SET_BLOCK,
  PLAYLISTS_SUBJECT,
  PREVIEW_DEBOUNCE_MS,
  RECAP_SUBJECT,
} from "../components/WidgetWorkshop/constants";
import {
  draftKeyOf,
  fittingBlocksOf,
  kindOf,
  listsTracksOf,
  presetDraftOf,
  reachableBlocksOf,
  ruleListOf,
  rulesFrom,
  withBlock,
  withFittingPlaylist,
  withFittingView,
  withSubject,
} from "../components/WidgetWorkshop/helpers";
import type {
  WorkshopSubject,
  SmartRefresh,
  WidgetKind,
  WidgetWorkshopState,
  WorkshopContext,
  WorkshopOpening,
} from "../components/WidgetWorkshop/types";
import { withSlotLabels } from "../components/WidgetWorkshop/PlaylistSteps/helpers";
import type { RuleWrite } from "../components/WidgetWorkshop/PlaylistSteps/types";
import { DEFAULT_PLAYLIST_SET, DEFAULT_QUERIES, DEFAULT_RECAP } from "../constants";
import { useRuleDrafting } from "./useRuleDrafting";

function withLocalClock(set: PlaylistSetQuery): PlaylistSetQuery {
  return { ...set, refresh: { ...set.refresh, timeZone: browserTimeZone() } };
}

export function useWidgetWorkshop(
  opening: WorkshopOpening,
  { catalog, grammar }: WorkshopContext
): WidgetWorkshopState {
  const [initial] = useState(() => withFittingView(opening.draft, catalog, grammar));
  const [baseline] = useState(() => draftKeyOf(initial));
  const [draft, setDraft] = useState<WidgetDraft>(initial);
  const [stash, setStash] = useState<Partial<Record<WidgetKind, WidgetQuery>>>({});
  const previewDraft = useDebounce(draft, { delay: PREVIEW_DEBOUNCE_MS });
  const { data: setGrammar } = useSetGrammar();

  const { purpose } = opening;
  const change = useCallback(
    (next: (current: WidgetDraft) => WidgetDraft) =>
      setDraft((current) => {
        const fitted = withFittingView(next(current), catalog, grammar);
        return purpose === "widget" ? withFittingPlaylist(fitted) : fitted;
      }),
    [catalog, grammar, purpose]
  );

  const setPlaylist = useCallback(
    (refresh: SmartRefresh | null) =>
      setDraft((current) => ({
        ...current,
        playlist: refresh === null ? null : { refresh, playlistId: current.playlist?.playlistId ?? null },
      })),
    []
  );

  const linkPlaylist = useCallback(
    (playlistId: string) =>
      setDraft((current) =>
        current.playlist ? { ...current, playlist: { ...current.playlist, playlistId } } : current
      ),
    []
  );

  const setQuery = useCallback((query: WidgetQuery) => change((current) => ({ ...current, query })), [change]);

  const updateRecipe = useCallback(
    (update: (recipe: RecipeQuery) => RecipeQuery) =>
      change((current) => (current.query.type === "recipe" ? { ...current, query: update(current.query) } : current)),
    [change]
  );

  const updateSet = useCallback(
    (update: (set: PlaylistSetQuery) => PlaylistSetQuery) =>
      change((current) =>
        current.query.type === "playlists" ? { ...current, query: update(current.query) } : current
      ),
    [change]
  );

  const setRecapPeriod = useCallback(
    (period: RecapPeriod) =>
      change((current) =>
        current.query.type === "recap" ? { ...current, query: { ...current.query, period } } : current
      ),
    [change]
  );

  const writeRules = useCallback(
    (write: RuleWrite) =>
      change((current) => {
        if (current.query.type === "recap") return current;
        const { mode, list } = ruleListOf(current.query.rules);
        const next = write([...list], mode);
        return { ...current, query: { ...current.query, rules: rulesFrom(next.mode, next.list) } };
      }),
    [change]
  );
  const drafting = useRuleDrafting(writeRules);
  const { closeRule } = drafting;

  const setRecipeSubject = useCallback(
    (subject: WorkshopSubject) => {
      closeRule();
      change((current) => {
        if (subject === PLAYLISTS_SUBJECT) {
          if (current.query.type === "playlists") return current;
          const action = PLAYLIST_SET_ACTIONS.includes(current.view.action) ? current.view.action : PLAYLIST_SET_ACTION;
          const view = { ...current.view, block: PLAYLIST_SET_BLOCK, action };
          return { ...current, query: withSlotLabels(withLocalClock(DEFAULT_PLAYLIST_SET), setGrammar), view };
        }
        if (subject === RECAP_SUBJECT)
          return current.query.type === "recap" ? current : { ...current, query: DEFAULT_RECAP };
        const base = current.query.type === "recipe" ? current.query : DEFAULT_QUERIES.recipe;
        return { ...current, query: withSubject(base, subject, grammar) };
      });
    },
    [change, closeRule, grammar, setGrammar]
  );

  const setKind = useCallback(
    (kind: WidgetKind) => {
      const leaving = draft.query;
      const leavingKind = kindOf(leaving);
      if (leavingKind === kind) return;
      const restored = stash[kind] ?? DEFAULT_QUERIES[kind];
      closeRule();
      setStash((saved) => ({ ...saved, [leavingKind]: leaving }));
      change((current) => ({ ...current, query: restored }));
    },
    [change, closeRule, draft.query, stash]
  );

  const applyPreset = useCallback(
    (preset: WidgetPreset) => {
      closeRule();
      change((current) => {
        const named = presetDraftOf(preset, current.meta.name);
        const query =
          named.query.type === "playlists" ? withSlotLabels(withLocalClock(named.query), setGrammar) : named.query;
        return { ...named, query, meta: { ...named.meta, description: current.meta.description } };
      });
    },
    [change, closeRule, setGrammar]
  );

  const setView = useCallback(
    (view: Partial<WidgetDraft["view"]>) => setDraft((current) => ({ ...current, view: { ...current.view, ...view } })),
    []
  );

  const setMeta = useCallback(
    (meta: Partial<WidgetDraft["meta"]>) => setDraft((current) => ({ ...current, meta: { ...current.meta, ...meta } })),
    []
  );

  const fitting = useMemo(() => fittingBlocksOf(draft.query, catalog, grammar), [draft.query, catalog, grammar]);
  const reachable = useMemo(() => reachableBlocksOf(draft.query, catalog, grammar), [draft.query, catalog, grammar]);

  return {
    draft,
    widgetId: opening.widgetId,
    purpose,
    kind: kindOf(draft.query),
    dirty: draftKeyOf(draft) !== baseline,
    playlistable: listsTracksOf(draft.query),
    setPlaylist,
    linkPlaylist,
    fitting,
    reachable,
    previewDraft,
    setKind,
    updateRecipe,
    updateSet,
    setRecapPeriod,
    setRecipeSubject,
    setQuery,
    applyPreset,
    setBlock: (block: WidgetBlock) => change((current) => withBlock(current, block, catalog)),
    setAction: (action: WidgetAction) => setView({ action }),
    setAccent: (accent: WidgetAccent) => setMeta({ accent }),
    setName: (name: string) => setMeta({ name }),
    setDescription: (description: string) => setMeta({ description }),
    setIcon: (icon: WidgetIcon) => setMeta({ icon }),
    setSize: (defaultSize: BoardSize) => change((current) => ({ ...current, defaultSize })),
    ...drafting,
  };
}
