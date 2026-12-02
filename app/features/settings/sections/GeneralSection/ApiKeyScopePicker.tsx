"use client";

import { useTranslation } from "react-i18next";

import { Checkbox } from "@components/ui/Checkbox";

import { SettingsField } from "../../components/SettingsField";
import { apiKeyScopeOptions } from "./helpers";
import { scopeCheckbox, scopeHint, scopeLabel, scopeList, scopeRow, scopeText } from "./styles";
import type { ApiKeyScopePickerProps } from "./types";

export function ApiKeyScopePicker({ selected, onToggle }: ApiKeyScopePickerProps) {
  const { t } = useTranslation("settings");

  return (
    <SettingsField label={t("api.create.scopesLabel")} helper={t("api.create.scopesHelper")}>
      <div role="group" aria-label={t("api.create.scopesLabel")} className={scopeList()}>
        {apiKeyScopeOptions().map((option) => {
          const checked = selected.includes(option.scope);
          return (
            <label key={option.scope} className={scopeRow({ checked })}>
              <Checkbox className={scopeCheckbox()} checked={checked} onCheckedChange={() => onToggle(option.scope)} />
              <span className={scopeText()}>
                <span className={scopeLabel()}>{t(`api.scopes.${option.key}.label`)}</span>
                <span className={scopeHint()}>{t(`api.scopes.${option.key}.hint`)}</span>
              </span>
            </label>
          );
        })}
      </div>
    </SettingsField>
  );
}
