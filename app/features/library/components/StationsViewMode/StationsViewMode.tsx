"use client";

import { Button } from "@components/ui/Button";
import { ConfirmationModal } from "@components/ui/ConfirmationModal";
import { useRefreshStation } from "@hooks/api/mutations/internet-radio/useRefreshStation";
import { useRemoveStation } from "@hooks/api/mutations/internet-radio/useRemoveStation";
import type { RadioStation } from "@hooks/api/queries/internet-radio/types";
import { useInternetRadioStations } from "@hooks/api/queries/internet-radio/useInternetRadioStations";
import { playerActions } from "@hooks/ui/player";
import { useStationPlayback } from "@hooks/ui/useStationPlayback";
import { Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { resolveStationSort } from "../../helpers";
import type { LibraryViewModeProps } from "../../types";
import { LibraryViewLayout } from "../LibraryViewLayout/LibraryViewLayout";
import { buildStationColumns } from "./columns";
import { NO_STATION_FACETS } from "./constants";
import { EditStationDialog } from "./EditStationDialog";
import { isStationLive, noNextPage, stationFacets, visibleStations } from "./helpers";
import { StationRows } from "./StationRows";
import type { StationActions, StationQuery } from "./types";

export function StationsViewMode({ controller, shell }: LibraryViewModeProps) {
  const { t, i18n } = useTranslation("library");
  const query = useInternetRadioStations(controller.view === "stations");
  const { toggleStation, statusOf } = useStationPlayback();
  const refreshStation = useRefreshStation();
  const removeStation = useRemoveStation(playerActions.forgetStation);
  const [editing, setEditing] = useState<RadioStation | null>(null);
  const [removing, setRemoving] = useState<RadioStation | null>(null);
  const language = i18n.language;
  const stations = query.data;

  const stationQuery = useMemo<StationQuery>(
    () => ({
      search: controller.search,
      sort: resolveStationSort(controller.sort),
      direction: controller.effectiveDirection,
      filters: controller.filters,
    }),
    [controller.search, controller.sort, controller.effectiveDirection, controller.filters]
  );

  const visible = useMemo(
    () => (stations === undefined ? undefined : visibleStations(stations, stationQuery, language)),
    [stations, stationQuery, language]
  );
  const facets = useMemo(
    () => (stations === undefined ? NO_STATION_FACETS : stationFacets(stations, stationQuery, language)),
    [stations, stationQuery, language]
  );

  const play = useCallback(
    (station: RadioStation) => toggleStation(visible ?? [], station.id),
    [toggleStation, visible]
  );

  const refresh = refreshStation.mutate;
  const actions = useMemo<StationActions>(
    () => ({
      statusOf,
      onPlay: play,
      onEdit: setEditing,
      onRefresh: (station) => refresh({ id: station.id }),
      onRemove: setRemoving,
    }),
    [statusOf, play, refresh]
  );

  const columns = useMemo(() => buildStationColumns({ actions, t }), [actions, t]);

  const confirmRemove = () => {
    if (removing === null) return;
    removeStation.mutate({ id: removing.id });
  };

  return (
    <>
      <LibraryViewLayout
        controller={controller}
        items={visible}
        total={visible?.length ?? 0}
        facets={facets}
        isLoading={query.isLoading}
        isError={query.isError}
        emptyAction={
          shell.onAddStation === undefined ? undefined : (
            <Button type="button" onClick={shell.onAddStation}>
              <Plus aria-hidden />
              {t("stations.add.button")}
            </Button>
          )
        }
        content={{
          layout: "table",
          columns,
          getRowId: (station) => station.id,
          hasNextPage: false,
          isFetchingNextPage: false,
          fetchNextPage: noNextPage,
          onRowClick: play,
          rowAttrs: (station) => ({ "data-live": isStationLive(statusOf(station.id)) ? "true" : undefined }),
          rows: shell.phone ? <StationRows stations={visible ?? []} actions={actions} /> : undefined,
        }}
        shell={shell}
      />

      <EditStationDialog station={editing} onClose={() => setEditing(null)} />

      <ConfirmationModal
        isOpen={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={confirmRemove}
        title={t("stations.remove.title")}
        message={t("stations.remove.message", { name: removing?.name ?? "" })}
        confirmText={t("stations.remove.confirm")}
        variant="danger"
      />
    </>
  );
}
