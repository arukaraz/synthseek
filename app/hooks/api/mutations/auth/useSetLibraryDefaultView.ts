import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useSetLibraryDefaultView() {
  const utils = trpc.useUtils();
  return trpc.auth.updateProfile.useMutation({
    onSuccess: (user) => {
      utils.auth.me.setData(undefined, user);
      const view = i18n.t(`library:page.tabs.${user.libraryDefaultView}`);
      toast.success(i18n.t("library:page.defaultView.saved", { view }), {
        description: i18n.t("library:page.defaultView.scope"),
      });
    },
    onError: (error) => errorToast(error, "auth.defaultViewFailed"),
  });
}
