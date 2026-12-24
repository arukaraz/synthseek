"use client";

import { withSlotLabels } from "@features/discover/components/WidgetWorkshop/PlaylistSteps/helpers";
import { SingleListSteps } from "@features/discover/components/WidgetWorkshop/PlaylistSteps/SingleListSteps";
import { ruleDraftOf, ruleOfDraft } from "@features/discover/components/SmartRuleForm/helpers";
import { SmartRuleForm } from "@features/discover/components/SmartRuleForm/SmartRuleForm";
import { useEnsureTrackRequest } from "@hooks/api/mutations/playlists/useEnsureTrackRequest";
import { useCreateWorkshopPlaylist } from "@hooks/api/mutations/playlists/useSmartPlaylistActions";
import { useSetGrammar } from "@hooks/api/queries/widgets/useSetGrammar";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useNewPlaylistForm } from "../../hooks/useNewPlaylistForm";
import { DraftTracks } from "./DraftTracks";
import { banTrack, draftRow, totalMinutes } from "./helpers";
import { ManualSearch } from "./ManualSearch";
import { NewDetails } from "./NewDetails";
import { PreviewPane } from "./PreviewPane";
import { RecipePreview } from "./RecipePreview";
import { ruleForm, versionNote, workshopScroll } from "./styles";
import { SuggestedEmpty } from "./SuggestedEmpty";
import type { NewPlaylistFormProps, SearchCandidate } from "./types";
import { WorkshopHeader } from "./WorkshopHeader";
import { WorkshopLayout } from "./WorkshopLayout";

export function NewPlaylistForm({ initial, onExit, onCreated }: NewPlaylistFormProps) {
  const { t } = useTranslation("contentDetail");
  const form = useNewPlaylistForm(initial);
  const { data: grammar } = useSetGrammar();
  const create = useCreateWorkshopPlaylist();
  const { ensure } = useEnsureTrackRequest();
  const [recipe] = useState(() => (initial.rule ? ruleDraftOf(initial.rule, "", initial.name) : null));
  const [recipeDraft, setRecipeDraft] = useState(recipe);

  const { type, tracks, set, setTracks, setSet } = form;
  const smart = type === "smart";
  const labelled = useMemo(() => withSlotLabels(set, grammar), [set, grammar]);
  const minutes = useMemo(() => totalMinutes(tracks), [tracks]);
  const inLibrary = tracks.filter((track) => track.inLibrary).length;
  const count = smart ? 0 : tracks.length;
  const shownName = form.name.trim() || t("workshop.newName");

  const addTrack = async (candidate: SearchCandidate) => {
    const requestId = await ensure(candidate.track);
    if (requestId === null) return;
    setTracks((current) =>
      current.some((track) => track.requestId === requestId) ? current : [...current, draftRow(candidate, requestId)]
    );
  };

  const submit = () => {
    const rule = recipeDraft && initial.rule ? ruleOfDraft(recipeDraft, initial.rule.timeZone) : null;
    const content = !smart
      ? { trackIds: tracks.map((track) => track.requestId) }
      : rule
        ? { smartRule: rule }
        : { smartSet: labelled };
    create.mutate(
      { name: shownName, description: form.description.trim(), visibility: form.visibility, ...content },
      { onSuccess: ({ id }) => onCreated({ id, name: shownName }) }
    );
  };

  const main = !smart ? (
    <DraftTracks
      tracks={tracks}
      onChange={setTracks}
      search={
        <ManualSearch
          listedRequestIds={new Set(tracks.map((track) => track.requestId))}
          listedExternalIds={new Set(tracks.map((track) => track.externalId))}
          onAdd={(candidate) => void addTrack(candidate)}
        />
      }
    />
  ) : (
    <div className={workshopScroll()}>
      <div className={ruleForm()}>
        {recipe ? (
          <SmartRuleForm initial={recipe} onChange={setRecipeDraft} />
        ) : (
          <>
            <p className={versionNote()}>{t("workshop.ruleHelp")}</p>
            <SingleListSteps set={set} onChange={setSet} nextAt={null} excludeSource={null} />
          </>
        )}
      </div>
    </div>
  );

  const side = !smart ? (
    <SuggestedEmpty message={tracks.length === 0 ? "workshop.suggestedEmpty" : "workshop.suggestedAfterCreate"} />
  ) : recipeDraft ? (
    <RecipePreview draft={recipeDraft} name={shownName} timeZone={initial.rule?.timeZone ?? "UTC"} />
  ) : (
    <PreviewPane
      playlistId={null}
      set={labelled}
      onBan={grammar ? (requestId) => setSet((current) => banTrack(current, requestId, grammar)) : undefined}
    />
  );

  return (
    <WorkshopLayout
      initialTab="details"
      header={
        <WorkshopHeader
          name={shownName}
          cover={null}
          trackCount={count}
          minutes={smart ? 0 : minutes}
          inLibrary={smart ? 0 : inLibrary}
          action={{ label: t("workshop.create"), pending: create.isPending, onClick: submit }}
          onExit={onExit}
        />
      }
      main={{ tab: smart ? "rule" : "tracks", content: main, count: smart ? undefined : tracks.length }}
      side={{ tab: smart ? "preview" : "suggested", content: side }}
      details={
        <NewDetails
          name={form.name}
          description={form.description}
          type={type}
          typeLocked={initial.cloned}
          visibility={form.visibility}
          origin={initial.origin}
          trackCount={count}
          minutes={smart ? 0 : minutes}
          inLibrary={smart ? 0 : inLibrary}
          facts={[]}
          onName={form.setName}
          onDescription={form.setDescription}
          onType={form.setType}
          onVisibility={form.setVisibility}
        />
      }
    />
  );
}
