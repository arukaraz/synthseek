import type { AppRouter } from "@api/__generated__/types";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";

type InternetRadioOutputs = inferRouterOutputs<AppRouter>["internetRadio"];
type InternetRadioInputs = inferRouterInputs<AppRouter>["internetRadio"];

export type RadioStation = InternetRadioOutputs["list"][number];
export type DirectorySearchInput = InternetRadioInputs["searchDirectory"];
export type DirectorySearch = InternetRadioOutputs["searchDirectory"];
export type DirectoryStation = Extract<DirectorySearch, { kind: "results" }>["results"][number];
export type AddressCheck = InternetRadioOutputs["checkAddress"];
export type FoundAddress = Extract<AddressCheck, { kind: "found" }>;
export type StationRefusal = Extract<AddressCheck, { kind: "refused" }>["reason"];
export type AddFromDirectoryResult = InternetRadioOutputs["addFromDirectory"];
export type AddFromAddressInput = InternetRadioInputs["addFromAddress"];
export type AddFromAddressResult = InternetRadioOutputs["addFromAddress"];
export type UpdateStationInput = InternetRadioInputs["update"];
export type UpdateStationResult = InternetRadioOutputs["update"];
export type RefreshStationResult = InternetRadioOutputs["refresh"];
