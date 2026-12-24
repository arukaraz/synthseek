"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { SettingsCard } from "@features/settings/components/SettingsCard";
import { useSaveVeto } from "@hooks/api/mutations/widgets/useVetoActions";
import { useSetGenres } from "@hooks/api/queries/widgets/useSetGenres";
import { useVeto } from "@hooks/api/queries/widgets/useVeto";
import { matchesTerms, searchTerms } from "@utils/search";

import { EMPTY_VETO, VETO_MENU_LIMIT } from "./constants";
import { VetoList } from "./VetoList";

export function NeverIncludeCard() {
  const { t } = useTranslation("widgets");
  const { data } = useVeto();
  const save = useSaveVeto();
  const veto = data ?? EMPTY_VETO;
  const [genreQuery, setGenreQuery] = useState("");
  const genres = useSetGenres();

  const genreOptions = useMemo(() => {
    const terms = searchTerms(genreQuery);
    return (genres.data ?? [])
      .filter((genre) => !veto.noTaste.includes(genre) && (terms.length === 0 || matchesTerms(terms, [genre])))
      .slice(0, VETO_MENU_LIMIT)
      .map((genre) => ({ value: genre, label: genre }));
  }, [genreQuery, genres.data, veto.noTaste]);

  return (
    <SettingsCard title={t("neverInclude.noTaste")} description={t("neverInclude.noTasteDescription")}>
      <VetoList
        label={t("neverInclude.genres")}
        placeholder={t("neverInclude.searchGenres")}
        entries={veto.noTaste.map((genre) => ({ value: genre, label: genre }))}
        options={genreOptions}
        query={genreQuery}
        onQueryChange={setGenreQuery}
        onAdd={(value) => save.mutate({ ...veto, noTaste: [...veto.noTaste, value] })}
        onRemove={(value) => save.mutate({ ...veto, noTaste: veto.noTaste.filter((entry) => entry !== value) })}
      />
    </SettingsCard>
  );
}
