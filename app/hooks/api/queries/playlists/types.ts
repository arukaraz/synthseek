import type { AppRouter } from "@api/__generated__/types";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";

type PlaylistInputs = inferRouterInputs<AppRouter>["playlists"];
type PlaylistOutputs = inferRouterOutputs<AppRouter>["playlists"];

export type SmartSetInput = PlaylistInputs["previewSmartSet"]["set"];
export type SmartSetPreview = PlaylistOutputs["previewSmartSet"];
export type PlaylistVersion = PlaylistOutputs["versions"]["versions"][number];
export type PlaylistVersionTracks = PlaylistOutputs["versionTracks"];
export type PlaylistDetail = inferRouterOutputs<AppRouter>["contentDetail"]["playlistDetail"];
export type PlaylistSmartDefinition = NonNullable<PlaylistDetail["smart"]>;
export type SmartRuleInput = Extract<PlaylistSmartDefinition, { kind: "recipe" }>["rule"];
