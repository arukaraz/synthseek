import type { DirectoryStation, RadioStation, StationRefusal } from "@hooks/api/queries/internet-radio/types";
import type { LiveStationStatus } from "@hooks/ui/player";
import type { TFunction } from "i18next";

import type { FilterParamMap, SortDirection, StationSort } from "../../types";
import type { STATION_ADD_TABS } from "./constants";

export type StationMark = "live" | "failed";

export type StationMenuKey = "play" | "stop" | "website" | "edit" | "refresh" | "remove";

export type StationAddTab = (typeof STATION_ADD_TABS)[number];

export interface StationFilters {
  country: string[];
  tag: string[];
}

export interface StationQuery {
  search: string;
  sort: StationSort;
  direction: SortDirection;
  filters: FilterParamMap;
}

export interface StationActions {
  statusOf: (stationId: string) => LiveStationStatus | null;
  onPlay: (station: RadioStation) => void;
  onEdit: (station: RadioStation) => void;
  onRefresh: (station: RadioStation) => void;
  onRemove: (station: RadioStation) => void;
}

export interface StationColumnOptions {
  actions: StationActions;
  t: TFunction<"library">;
}

export interface StationLiveMarkProps {
  status: LiveStationStatus | null;
}

export interface StationPrimaryCellProps {
  station: RadioStation;
  actions: StationActions;
}

export interface StationActionsCellProps {
  station: RadioStation;
  actions: StationActions;
}

export interface StationRowsProps {
  stations: RadioStation[];
  actions: StationActions;
}

export interface AddStationButtonProps {
  appearance?: "button" | "icon";
  label?: string;
  onClick: () => void;
}

export interface AddStationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface AddressTabProps {
  onAdded: () => void;
}

export interface DirectoryResultRowProps {
  station: DirectoryStation;
  added: boolean;
  pending: boolean;
  onAdd: () => void;
}

export interface RefusalNoticeProps {
  reason: StationRefusal;
}

export interface EditStationDialogProps {
  station: RadioStation | null;
  onClose: () => void;
}

export interface EditStationFormProps {
  station: RadioStation;
  onClose: () => void;
}

export interface StationUpdateDraft {
  name: string;
  address: string;
}
