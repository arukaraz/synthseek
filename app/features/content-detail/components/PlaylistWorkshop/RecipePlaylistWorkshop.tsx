"use client";

import { ruleDraftOf, ruleOfDraft } from "@features/discover/components/SmartRuleForm/helpers";
import { SmartRuleForm } from "@features/discover/components/SmartRuleForm/SmartRuleForm";
import { useSaveSmartPlaylist } from "@hooks/api/mutations/widgets/useSaveSmartPlaylist";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { recipeFacts } from "./helpers";
import { RecipePreview } from "./RecipePreview";
import { SmartFrame } from "./SmartFrame";
import { ruleForm, workshopScroll } from "./styles";
import type { RecipeWorkshopProps } from "./types";

export function RecipePlaylistWorkshop(props: RecipeWorkshopProps) {
  const { playlist, smart } = props;
  const { t } = useTranslation("contentDetail");
  const { rule } = smart;
  const [initial] = useState(() => ruleDraftOf(rule, playlist.id, playlist.name));
  const [draft, setDraft] = useState(initial);
  const [baseline, setBaseline] = useState(() => JSON.stringify(ruleOfDraft(initial, rule.timeZone)));
  const save = useSaveSmartPlaylist();
  const next = ruleOfDraft(draft, rule.timeZone);
  const dirty = next !== null && JSON.stringify(next) !== baseline;

  return (
    <SmartFrame
      {...props}
      facts={recipeFacts(rule)}
      action={
        dirty
          ? {
              label: t("workshop.saveRule"),
              pending: save.isPending,
              onClick: () =>
                save.mutate(
                  { playlistId: playlist.id, name: playlist.name, ...next },
                  { onSuccess: () => setBaseline(JSON.stringify(next)) }
                ),
            }
          : undefined
      }
      main={
        <div className={workshopScroll()}>
          <div className={ruleForm()}>
            <SmartRuleForm initial={initial} note={t("workshop.recipeNote")} onChange={setDraft} />
          </div>
        </div>
      }
      side={<RecipePreview draft={draft} name={playlist.name} timeZone={rule.timeZone} />}
    />
  );
}
