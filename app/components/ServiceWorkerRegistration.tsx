"use client";

import { APP_SCOPE, SERVICE_WORKER_PATH } from "@modules/pwa";
import { useEffect } from "react";

export function ServiceWorkerRegistration() {
  useEffect(() => {
    const container: ServiceWorkerContainer | undefined = navigator.serviceWorker;
    if (!window.isSecureContext || container === undefined) return;
    void container.register(SERVICE_WORKER_PATH, { scope: APP_SCOPE });
  }, []);
  return null;
}
