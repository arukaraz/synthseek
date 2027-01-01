"use client";

import { useCallback } from "react";

import { presetFitOf } from "@features/search/components/ConfigRequestModal/formatFit";
import { useDownloadSourcesAvailability, useMyRequestPreset } from "@hooks/api";
import { useUsers } from "@hooks/api/queries/useUsers";
import { useAuthContext } from "@modules/providers/AuthProvider";

import { memberPresetFitOf } from "../helpers";
import type { PresetAttention, PresetMember } from "../types";

export function usePresetAttention(): PresetAttention {
  const { isAdmin } = useAuthContext();
  const { data: mine } = useMyRequestPreset();
  const { data: availability } = useDownloadSourcesAvailability();
  const { data: members } = useUsers({ enabled: isAdmin });

  const server = mine?.server ?? null;
  const serverFit = isAdmin ? presetFitOf(server, availability) : null;
  const memberNeedsAttention = useCallback(
    (member: PresetMember) => memberPresetFitOf(member, server, availability) !== null,
    [server, availability]
  );

  return {
    own: presetFitOf(mine?.effective.preset, availability) !== null,
    server: serverFit !== null,
    members: serverFit?.kind === "blocked" || (isAdmin && (members ?? []).some(memberNeedsAttention)),
    memberNeedsAttention,
  };
}
