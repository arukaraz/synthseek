"use client";

import { useSetSlotOrigin } from "@hooks/api/mutations/playlists/useSmartPlaylistActions";
import type { SetSlot } from "@hooks/api/queries/widgets/types";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { memberSet, smartSetFacts } from "./helpers";
import { MemberRule } from "./MemberRule";
import { PreviewPane } from "./PreviewPane";
import { SmartFrame } from "./SmartFrame";
import type { MemberWorkshopProps } from "./types";

export function MemberPlaylistWorkshop(props: MemberWorkshopProps) {
  const { playlist, smart } = props;
  const { t } = useTranslation("contentDetail");
  const stored = smart.set.slots.find((slot) => slot.id === smart.slotId);
  const [draft, setDraft] = useState<SetSlot | null>(null);
  const save = useSetSlotOrigin();
  const slot = draft ?? stored;
  const previewSet = useMemo(() => (slot ? memberSet(smart.set, slot) : null), [smart.set, slot]);

  if (!slot || !stored || !previewSet) return null;

  const dirty = slot.origin !== stored.origin || slot.param !== stored.param;

  return (
    <SmartFrame
      {...props}
      facts={smartSetFacts(smart.set, smart.nextRunAt)}
      action={
        dirty
          ? {
              label: t("workshop.saveRule"),
              pending: save.isPending,
              disabled: slot.origin === "playlist" && slot.param === null,
              onClick: () =>
                save.mutate(
                  {
                    widgetId: smart.widgetId,
                    slotId: smart.slotId,
                    origin: slot.origin,
                    param: slot.param,
                    label: slot.label,
                  },
                  { onSuccess: () => setDraft(null) }
                ),
            }
          : undefined
      }
      main={
        <MemberRule
          playlistName={playlist.name}
          member={smart}
          slot={slot}
          onSlotChange={(change) => setDraft(change(slot))}
        />
      }
      side={<PreviewPane playlistId={playlist.id} set={previewSet} />}
    />
  );
}
