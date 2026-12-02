import { docsUrl } from "@utils/docs-url";

import type { ApiKeyScope, ApiKeyScopeKey } from "./types";

export const MCP_TOOLS_DOCS_URL = docsUrl("ai-assistants/#the-tools");

export const API_KEY_SCOPE_KEYS: Readonly<Record<ApiKeyScope, ApiKeyScopeKey>> = {
  mcp: "assistant",
  "library:read": "libraryRead",
  "requests:read": "requestsRead",
  "requests:write": "requestsWrite",
  "playlists:read": "playlistsRead",
  "playlists:write": "playlistsWrite",
};
