"use client";

import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";

import { EmptyState } from "@components/ui/EmptyState";
import { SectionLoading } from "@components/ui/SectionLoading";
import { useWidgetCatalog } from "@hooks/api/queries/widgets/useWidgetCatalog";
import { useWidgetGrammar } from "@hooks/api/queries/widgets/useWidgetGrammar";
import { useWidgetHousehold } from "@hooks/api/queries/widgets/useWidgetHousehold";
import { useWidgetPresets } from "@hooks/api/queries/widgets/useWidgetPresets";
import { useCountry } from "@modules/providers/CountryProvider";

import { SmartRuleFields } from "./SmartRuleFields";
import type { SmartRuleFormProps } from "./types";

export function SmartRuleForm({ initial, note, onChange }: SmartRuleFormProps) {
  const { t } = useTranslation("widgets");
  const { country } = useCountry();
  const catalog = useWidgetCatalog();
  const grammar = useWidgetGrammar();
  const presets = useWidgetPresets();
  const household = useWidgetHousehold();

  if (catalog.isError || grammar.isError || presets.isError)
    return (
      <EmptyState
        icon={AlertTriangle}
        title={t("playlist.loadError.title")}
        description={t("playlist.loadError.description")}
      />
    );
  if (!catalog.data || !grammar.data || !presets.data) return <SectionLoading />;

  return (
    <SmartRuleFields
      initial={initial}
      note={note}
      onChange={onChange}
      context={{
        catalog: catalog.data,
        grammar: grammar.data,
        presets: presets.data,
        country,
        people: household.data ?? [],
      }}
    />
  );
}
