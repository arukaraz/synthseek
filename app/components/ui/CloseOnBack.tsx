"use client";

import { useCloseWatcher } from "@hooks/ui/useCloseWatcher";

export function CloseOnBack() {
  useCloseWatcher(true);
  return null;
}
