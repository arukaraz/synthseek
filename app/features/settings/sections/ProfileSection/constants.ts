import type { RequestPresetOrigin } from "@features/search/components/ConfigRequestModal/types";
import type { ParseKeys } from "i18next";

import type { LinkCallbackOutcome, RatingSyncUnavailableReason, SourceLinkOutcome } from "./types";

export const PLEX_SOURCE_KEY = "plex";

export const NO_LINK_OUTCOME: LinkCallbackOutcome = { linked: false, failure: null };

export const SERVICES_HREF = "/settings/connections/services";

export const SIGN_IN_ANCHOR = "signIn";

export const LOCKED_PRESET_KEYS: Readonly<Record<RequestPresetOrigin, ParseKeys<"settings">>> = {
  user: "requestPreset.locked.byAdmin",
  server: "requestPreset.locked.server",
  last: "requestPreset.locked.last",
  factory: "requestPreset.locked.default",
};

export const REPORT_FAILURE_KEYS: Readonly<Record<string, ParseKeys<"settings">>> = {
  unauthorized: "profile.connected.plex.reporting.unauthorized",
  unreachable: "profile.connected.plex.reporting.unreachable",
};

export const RATING_SYNC_UNAVAILABLE_KEYS: Readonly<Record<RatingSyncUnavailableReason, ParseKeys<"settings">>> = {
  not_connected: "profile.connected.ratingSync.preview.notConnected",
  unauthorized: "profile.connected.ratingSync.preview.unauthorized",
  unreachable: "profile.connected.ratingSync.preview.unreachable",
};

export const SERVER_REPORT_FAILURE_KEYS: Readonly<Record<string, ParseKeys<"settings">>> = {
  unauthorized: "profile.connected.server.unauthorized",
  unreachable: "profile.connected.server.unreachable",
};

export const LINK_OUTCOME_KEYS: Readonly<Record<SourceLinkOutcome, ParseKeys<"settings">>> = {
  linked: "profile.connected.server.linked",
  refused: "profile.connected.server.refused",
  unreachable: "profile.connected.server.linkUnreachable",
  unsupported: "profile.connected.server.linkUnreachable",
};
