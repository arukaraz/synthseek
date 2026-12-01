"use client";

import { Input } from "@components/ui/Input";
import { InlineError } from "@components/ui/InlineError";
import { SearchSelect } from "@components/ui/SearchSelect";
import { Spinner } from "@components/ui/Spinner";
import { useAddStationFromDirectory } from "@hooks/api/mutations/internet-radio/useAddStationFromDirectory";
import type { DirectoryStation } from "@hooks/api/queries/internet-radio/types";
import { useDirectorySearch } from "@hooks/api/queries/internet-radio/useDirectorySearch";
import { useDebounce } from "@hooks/ui/useDebounce";
import { extractAppCode } from "@modules/errors";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { ANY_COUNTRY, DIRECTORY_DEBOUNCE_MS, NO_DIRECTORY_INPUT } from "./constants";
import { DirectoryResultRow } from "./DirectoryResultRow";
import { directoryCountryOptions, directoryInputOf } from "./helpers";
import {
  directoryControls,
  directoryCountryField,
  directoryHint,
  directoryIdleHint,
  directoryNote,
  directoryResults,
  directoryState,
  directoryTextField,
  stationDialogPanel,
} from "./styles";

export function DirectoryTab() {
  const { t, i18n } = useTranslation("library");
  const [text, setText] = useState("");
  const [country, setCountry] = useState(ANY_COUNTRY);
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const debouncedText = useDebounce(text, { delay: DIRECTORY_DEBOUNCE_MS });
  const input = useMemo(() => directoryInputOf(debouncedText, country), [debouncedText, country]);
  const search = useDirectorySearch(input ?? NO_DIRECTORY_INPUT, input !== null);
  const add = useAddStationFromDirectory();
  const language = i18n.language;
  const anyCountry = t("stations.add.anyCountry");
  const countryOptions = useMemo(() => directoryCountryOptions(anyCountry, language), [anyCountry, language]);
  const data = search.data;

  const markAdded = (station: DirectoryStation) => setAddedIds((ids) => [...ids, station.directoryId]);

  const handleAdd = (station: DirectoryStation) => {
    add.mutate(
      { directoryId: station.directoryId },
      {
        onSuccess: (result) => {
          if (result.kind === "added") markAdded(station);
        },
        onError: (error) => {
          if (extractAppCode(error) === "INTERNET_RADIO_ALREADY_IN_LIST") markAdded(station);
        },
      }
    );
  };

  return (
    <div className={stationDialogPanel()}>
      <div className={directoryControls()}>
        <div className={directoryTextField()}>
          <Input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t("stations.add.queryPlaceholder")}
            aria-label={t("stations.add.queryLabel")}
            autoComplete="off"
          />
        </div>
        <div className={directoryCountryField()}>
          <SearchSelect
            value={country}
            options={countryOptions}
            onChange={setCountry}
            ariaLabel={t("stations.add.countryLabel")}
            searchPlaceholder={t("stations.add.countrySearch")}
            emptyText={t("stations.add.countryEmpty")}
          />
        </div>
      </div>

      {input === null ? (
        <p className={directoryIdleHint()}>{t("stations.add.hint")}</p>
      ) : search.isError ? (
        <InlineError error={search.error} />
      ) : data === undefined ? (
        <div className={directoryState()}>
          <Spinner size="md" label={t("stations.add.loading")} />
        </div>
      ) : data.kind === "directoryUnavailable" ? (
        <p className={directoryHint()}>{t("stations.add.directoryUnavailable")}</p>
      ) : data.results.length === 0 ? (
        <p className={directoryHint()}>{t("stations.add.noResults")}</p>
      ) : (
        <ul className={directoryResults()} aria-label={t("stations.add.resultsLabel")}>
          {data.results.map((station) => (
            <DirectoryResultRow
              key={station.directoryId}
              station={station}
              added={addedIds.includes(station.directoryId)}
              pending={add.isPending && add.variables?.directoryId === station.directoryId}
              onAdd={() => handleAdd(station)}
            />
          ))}
        </ul>
      )}

      <p className={directoryNote()}>{t("stations.add.directoryNote")}</p>
    </div>
  );
}
