import i18n from "@locale";
import { toast } from "sonner";

import type { StationRefusal } from "../../queries/internet-radio/types";

export function refusalToast(reason: StationRefusal, withText: boolean): void {
  const title = i18n.t(`library:stations.refusal.${reason}.title`);
  if (!withText) {
    toast.error(title);
    return;
  }
  toast.error(title, { description: i18n.t(`library:stations.refusal.${reason}.text`) });
}

export function directoryUnavailableToast(): void {
  toast.error(i18n.t("library:stations.add.directoryUnavailable"));
}
