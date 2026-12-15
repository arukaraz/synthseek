import { layerClosedThisTask, watchCloseRequest } from "@utils/closeWatcher";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { COARSE_POINTER_QUERY, EXIT_HINT_MS, EXIT_HINT_TOAST_ID, INSTALLED_APP_QUERY } from "./constants";

export function useBackExitGuard(): void {
  const { t } = useTranslation("appShell");
  useEffect(() => {
    const navigation = window.navigation;
    if (navigation === undefined) return;
    if (!window.matchMedia(INSTALLED_APP_QUERY).matches || !window.matchMedia(COARSE_POINTER_QUERY).matches) return;
    let release: (() => void) | null = null;
    let timer: number | undefined;
    const arm = () => {
      if (release !== null || navigation.canGoBack) return;
      release = watchCloseRequest(onBack);
    };
    const disarm = () => {
      release?.();
      release = null;
    };
    const onBack = () => {
      release = null;
      if (layerClosedThisTask()) {
        arm();
        return;
      }
      toast(t("installedApp.exitHint"), { id: EXIT_HINT_TOAST_ID, duration: EXIT_HINT_MS });
      window.clearTimeout(timer);
      timer = window.setTimeout(arm, EXIT_HINT_MS);
    };
    const onEntryChange = () => {
      if (navigation.canGoBack) disarm();
      else arm();
    };
    navigation.addEventListener("currententrychange", onEntryChange);
    arm();
    return () => {
      navigation.removeEventListener("currententrychange", onEntryChange);
      window.clearTimeout(timer);
      disarm();
    };
  }, [t]);
}
