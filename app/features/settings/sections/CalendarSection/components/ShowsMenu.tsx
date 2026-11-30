"use client";

import { MapPin } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { SearchComboboxPickSource } from "@components/ui/SearchCombobox";
import { useSetShowsLocation } from "@hooks/api/mutations/concerts/useSetShowsLocation";
import { cityLabel, radiusLabel } from "@utils/show-format";

import { RADIUS_CHOICES } from "../constants";
import { cityName, cityRow, hintText, menuGroup, menuGroupLabel, radiusChip, textButton, typesStrip } from "../styles";
import { CityPicker } from "./CityPicker";
import { KindSwitchRow } from "./KindSwitchRow";
import type { ShowsMenuProps } from "./types";

export function ShowsMenu({ shown, onShownChange, location, locationFailed }: ShowsMenuProps) {
  const { t } = useTranslation("follows");
  const save = useSetShowsLocation();
  const [picking, setPicking] = useState(false);
  const cityButton = useRef<HTMLButtonElement>(null);
  const city = location?.city ?? null;
  const radiusKm = location?.radiusKm ?? null;

  const pickCity = (cityId: string, source: SearchComboboxPickSource) => {
    save.mutate({ cityId, radiusKm });
    if (source === "keyboard") cityButton.current?.focus();
    setPicking(false);
  };

  return (
    <>
      <KindSwitchRow
        label={t("filters.showOnCalendar")}
        description={t("filters.showsFrom")}
        checked={shown}
        onChange={onShownChange}
      />
      <div className={menuGroup()}>
        <span className={menuGroupLabel()}>{t("shows.around")}</span>
        <div className={cityRow()}>
          <span className={cityName()}>
            <MapPin aria-hidden />
            {city === null ? t("shows.noCitySet") : cityLabel(city)}
          </span>
          <button
            ref={cityButton}
            type="button"
            className={textButton()}
            aria-expanded={picking}
            disabled={location === undefined}
            onClick={() => setPicking((open) => !open)}
          >
            {city === null ? t("shows.setCity") : t("shows.changeCity")}
          </button>
        </div>
        {picking ? <CityPicker onPick={pickCity} /> : null}
      </div>
      <div className={menuGroup()}>
        <span className={menuGroupLabel()}>{t("shows.distance")}</span>
        <div className={typesStrip()} role="group" aria-label={t("shows.distance")}>
          {RADIUS_CHOICES.map((choice) => (
            <button
              key={choice ?? "anywhere"}
              type="button"
              className={radiusChip({ on: location !== undefined && radiusKm === choice })}
              aria-pressed={location !== undefined && radiusKm === choice}
              disabled={location === undefined}
              onClick={() => save.mutate({ cityId: city?.id ?? null, radiusKm: choice })}
            >
              {radiusLabel(choice)}
            </button>
          ))}
        </div>
        {locationFailed && location === undefined ? (
          <p className={hintText()} role="alert">
            {t("shows.placeLoadError")}
          </p>
        ) : (
          <p className={hintText()}>{t("shows.distanceHint")}</p>
        )}
      </div>
    </>
  );
}
