"use client";

import { withSlotLabels } from "@features/discover/components/WidgetWorkshop/PlaylistSteps/helpers";
import { SingleListSteps } from "@features/discover/components/WidgetWorkshop/PlaylistSteps/SingleListSteps";
import { useKeepVersion, useUpdateSmartSet } from "@hooks/api/mutations/playlists/useSmartPlaylistActions";
import { useSetGrammar } from "@hooks/api/queries/widgets/useSetGrammar";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useSmartSetDraft } from "../../hooks/useSmartSetDraft";
import { banTrack, smartSetFacts } from "./helpers";
import { PreviewPane } from "./PreviewPane";
import { SmartFrame } from "./SmartFrame";
import { ruleForm, versionNote, workshopScroll } from "./styles";
import type { SetWorkshopProps } from "./types";
import { VersionsList } from "./VersionsList";

export function SetPlaylistWorkshop(props: SetWorkshopProps) {
  const { playlist, smart } = props;
  const { t } = useTranslation("contentDetail");
  const { data: grammar } = useSetGrammar();
  const { set, change, dirty } = useSmartSetDraft(smart.set);
  const update = useUpdateSmartSet();
  const keep = useKeepVersion();
  const [previewing, setPreviewing] = useState<number | null>(null);
  const [kept, setKept] = useState<number | null>(null);

  const labelled = useMemo(() => withSlotLabels(set, grammar), [set, grammar]);
  const currentRequestIds = useMemo(
    () => new Set(playlist.tracks.flatMap((track) => (track.requestId === null ? [] : [track.requestId]))),
    [playlist.tracks]
  );
  const versioned = smart.set.onRefresh.mode === "replace";

  return (
    <SmartFrame
      {...props}
      facts={smartSetFacts(smart.set, smart.nextRunAt)}
      requestedTab={previewing === null ? null : "preview"}
      action={
        dirty
          ? {
              label: t("workshop.saveRule"),
              pending: update.isPending,
              onClick: () => {
                setKept(null);
                update.mutate({ playlistId: playlist.id, set: labelled });
              },
            }
          : undefined
      }
      versions={
        versioned ? (
          <VersionsList
            playlistId={playlist.id}
            name={playlist.name}
            keep={smart.set.onRefresh.keep}
            trackCount={playlist.tracks.length}
            previewing={previewing}
            kept={kept}
            onPreview={setPreviewing}
          />
        ) : undefined
      }
      main={
        <div className={workshopScroll()}>
          <div className={ruleForm()}>
            <p className={versionNote()}>{t("workshop.ruleHelp")}</p>
            <SingleListSteps set={set} onChange={change} nextAt={smart.nextRunAt} excludeSource={playlist.id} />
          </div>
        </div>
      }
      side={
        <PreviewPane
          playlistId={playlist.id}
          set={labelled}
          onBan={grammar ? (requestId) => change((current) => banTrack(current, requestId, grammar)) : undefined}
          version={
            previewing === null
              ? null
              : {
                  version: previewing,
                  currentRequestIds,
                  keeping: keep.isPending,
                  onDiscard: () => setPreviewing(null),
                  onKeep: () =>
                    keep.mutate(
                      { playlistId: playlist.id, version: previewing },
                      {
                        onSuccess: () => {
                          setKept(previewing);
                          setPreviewing(null);
                        },
                      }
                    ),
                }
          }
        />
      }
    />
  );
}
