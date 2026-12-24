"use client";

import { useTranslation } from "react-i18next";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { SelectMenu } from "@components/ui/SelectMenu";

import { paramKindOf, withOrigin, withParam } from "./helpers";
import { SlotParam } from "./SlotParam";
import { slotCell } from "./styles";
import type { SlotSourceProps } from "./types";

export function SlotSource({ slot, grammar, onChange }: SlotSourceProps) {
  const { t } = useTranslation("widgets");
  const kind = paramKindOf(grammar, slot.origin);

  return (
    <>
      <span className={slotCell({ alone: kind === "none" })}>
        <SelectMenu
          ariaLabel={t("set.origin")}
          value={slot.origin}
          options={grammar.origins.map((origin) => ({ value: origin.key, label: t(`set.origins.${origin.key}`) }))}
          onChange={(origin) => onChange((current) => withOrigin(current, grammar, origin))}
          adornment={
            kind === "taste" ? (
              <InfoTooltip
                trigger="click"
                title={t("set.origins.taste")}
                description={t("set.tasteHelp", { max: grammar.limits.tasteGroupsMax })}
                triggerLabel={t("set.tasteHelpLabel")}
              />
            ) : undefined
          }
        />
      </span>
      {kind === "none" ? null : (
        <span className={slotCell({ linked: slot.origin === "playlist" })}>
          <SlotParam
            slot={slot}
            kind={kind}
            grammar={grammar}
            onChange={(param, label) => onChange((current) => withParam(current, grammar, param, label))}
          />
        </span>
      )}
    </>
  );
}
