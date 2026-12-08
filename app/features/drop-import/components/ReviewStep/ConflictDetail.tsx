"use client";

import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { Spinner } from "@components/ui/Spinner";
import { useDropImportSongCandidates } from "@hooks/api";

import { detailsHint, pickerHint, statusChip } from "../../styles";
import { ConflictTable } from "./ConflictTable";
import { OBSERVED_CANDIDATE_LIMIT } from "./constants";
import { FileHead } from "./FileHead";
import { FindButton } from "./FindButton";
import { conflictSongs, observedSongQuery, secondsOf } from "./helpers";
import { LeaveOutButton } from "./LeaveOutButton";
import { PickingDetail } from "./PickingDetail";
import { SongLine } from "./SongLine";
import { actions, finderBusy, songList } from "./styles";
import type { FileDeskProps } from "./types";

export function ConflictDetail({ file, desk }: FileDeskProps) {
  const { t } = useTranslation("library");
  const conflict = file.identity_conflict;
  const search = useDropImportSongCandidates(file.id, observedSongQuery(file), conflict !== null);

  if (desk.findingId === file.id || conflict === null) return <PickingDetail file={file} desk={desk} />;

  const songs = conflictSongs(conflict);
  const bySound = conflict.kind !== "tags";
  const heldLabel = t(bySound ? "dropImport.conflict.itsTags" : "dropImport.conflict.itsSound");
  const otherLabel = t(bySound ? "dropImport.conflict.itsSound" : "dropImport.conflict.itsTags");
  const held = search.data?.held ?? null;
  const others = (search.data?.candidates ?? [])
    .filter((candidate) => candidate.trackId !== conflict.matched.externalId)
    .slice(0, OBSERVED_CANDIDATE_LIMIT);
  const fileSeconds = secondsOf(file.duration_ms);
  const rows = [
    ...(held === null ? [] : [{ candidate: held, label: heldLabel }]),
    ...others.map((candidate) => ({ candidate, label: otherLabel })),
  ];

  return (
    <>
      <FileHead file={file} />
      <p className={detailsHint()}>
        {songs.observed === null
          ? t(bySound ? "dropImport.conflict.audioUnknown" : "dropImport.conflict.tagsUnknown", {
              matched: songs.matched,
            })
          : t(bySound ? "dropImport.conflict.audio" : "dropImport.conflict.tags", {
              matched: songs.matched,
              observed: songs.observed,
            })}
      </p>
      <ConflictTable conflict={conflict} caption={file.original_name} />

      <div>
        <p className={pickerHint()}>{t("dropImport.conflict.pickHint")}</p>
        {search.isLoading ? (
          <div className={finderBusy()}>
            <Spinner size="sm" />
          </div>
        ) : (
          <ul className={songList()}>
            {rows.map(({ candidate, label }, index) => (
              <SongLine
                key={candidate.trackId}
                trackId={candidate.trackId}
                title={candidate.title}
                artist={candidate.artist}
                album={candidate.albumName}
                image={candidate.image}
                durationSeconds={candidate.durationSeconds}
                hasPreview={candidate.hasPreview}
                fileSeconds={fileSeconds}
                slot={index}
                chips={<span className={statusChip({ tone: "neutral" })}>{label}</span>}
                action={
                  <Button variant="outline" size="sm" disabled={desk.busy} onClick={() => desk.pick(file, candidate)}>
                    {t("dropImport.find.pick")}
                  </Button>
                }
              />
            ))}
          </ul>
        )}
      </div>

      <div className={actions()}>
        <FindButton file={file} desk={desk} />
        <LeaveOutButton file={file} desk={desk} />
      </div>
    </>
  );
}
