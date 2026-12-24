"use client";

import { Pin } from "lucide-react";
import { useTranslation } from "react-i18next";

import { DeleteButton } from "@components/ui/DeleteButton";
import { IconButton } from "@components/ui/IconButton";
import { Input } from "@components/ui/Input";

import { isLinkedSlot, paramKindOf, withSlot } from "./helpers";
import { SlotSource } from "./SlotSource";
import { slotActions, slotMessage, slotName, slotNumber, slotRow } from "./styles";
import type { SlotRowProps } from "./types";

export function SlotRow({ slot, index, set, grammar, result, onChange }: SlotRowProps) {
  const { t } = useTranslation("widgets");
  const shown = slot.name.trim().length > 0 ? slot.name : slot.label;
  const update = (change: Parameters<typeof withSlot>[2]) => onChange((current) => withSlot(current, slot.id, change));
  const kind = paramKindOf(grammar, slot.origin);
  const alone = kind === "none";
  const linked = isLinkedSlot(slot);
  const hidden = result?.hidden.find((entry) => entry.slotId === slot.id);

  return (
    <div className={slotRow()}>
      <span className={slotNumber()}>{index + 1}</span>
      <SlotSource slot={slot} grammar={grammar} onChange={update} />
      {linked ? null : (
        <span className={slotName({ wide: alone })}>
          <Input
            aria-label={t("set.listName")}
            placeholder={slot.label}
            maxLength={grammar.limits.nameMax}
            value={slot.name}
            onChange={(event) => {
              const name = event.target.value;
              update((current) => ({ ...current, name }));
            }}
          />
        </span>
      )}
      <span className={slotActions()}>
        {linked ? null : (
          <IconButton
            icon={Pin}
            size="sm"
            animated={false}
            aria-pressed={slot.pinned}
            aria-label={t(slot.pinned ? "set.unpin" : "set.pin", { name: shown })}
            title={t(slot.pinned ? "set.unpin" : "set.pin", { name: shown })}
            onClick={() => update((current) => ({ ...current, pinned: !current.pinned }))}
          />
        )}
        <DeleteButton
          iconOnly
          animated={false}
          disabled={set.slots.length === 1}
          label={t("set.removeList", { name: shown })}
          onClick={() =>
            onChange((current) => ({ ...current, slots: current.slots.filter((entry) => entry.id !== slot.id) }))
          }
        />
      </span>
      {hidden && linked ? (
        <span className={slotMessage()}>{t("set.linkedGone")}</span>
      ) : hidden && hidden.found !== null ? (
        <span className={slotMessage()}>{t("set.hiddenSlot", { found: hidden.found, min: set.mix.minTracks })}</span>
      ) : null}
    </div>
  );
}
