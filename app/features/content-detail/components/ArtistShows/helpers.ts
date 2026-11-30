import type { ShowsLocation } from "@hooks/api/queries/concerts/types";
import i18n from "@locale";

export function artistShowsEmptyText(location: ShowsLocation | undefined): string {
  if (location === undefined) return i18n.t("follows:shows.emptyPlain");
  if (location.radiusKm === null) return i18n.t("follows:shows.emptyAnywhere");
  if (location.city === null) return i18n.t("follows:shows.emptyNoCity");
  return i18n.t("follows:shows.emptyNear", { city: location.city.name });
}
