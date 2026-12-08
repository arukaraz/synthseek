"use client";

import type { LibraryTrackItem } from "@hooks/api/queries/library/types";
import { useCallback, useMemo, useState } from "react";

import type { LibraryLocalActions, LibraryLocalRequest } from "../types";

export function useLibraryLocalRequest() {
  const [request, setRequest] = useState<LibraryLocalRequest | null>(null);

  const openFind = useCallback((item: LibraryTrackItem) => setRequest({ kind: "find", item }), []);
  const openTags = useCallback((item: LibraryTrackItem) => setRequest({ kind: "tags", item }), []);
  const close = useCallback(() => setRequest(null), []);

  const actions = useMemo<LibraryLocalActions>(() => ({ openFind, openTags }), [openFind, openTags]);

  return { actions, flowProps: { request, onClose: close } };
}
