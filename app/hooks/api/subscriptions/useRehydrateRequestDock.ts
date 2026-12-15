import { trpc } from "@utils/trpc";
import { useEffect } from "react";

import { rehydrateRequestDock } from "./shared/requestDockRehydration";

export function useRehydrateRequestDock(): void {
  const utils = trpc.useUtils();

  useEffect(() => {
    void rehydrateRequestDock(utils).catch(() => undefined);
  }, [utils]);
}
