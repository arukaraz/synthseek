"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useDismissWhatsNew } from "@hooks/api/mutations/updates/useDismissWhatsNew";
import { useWhatsNew } from "@hooks/api/queries/useWhatsNew";
import { useAuthContext } from "@modules/providers/AuthProvider";

import { WhatsNewDialog } from "./WhatsNewDialog";
import { hasHighlightMedia } from "./helpers";
import { openButton, openButtonIcon } from "./styles";
import type { WhatsNewButtonProps } from "./types";

export function WhatsNewButton({ entry }: WhatsNewButtonProps) {
  const { t } = useTranslation("settings");
  const { isAdmin } = useAuthContext();
  const { data } = useWhatsNew();
  const dismiss = useDismissWhatsNew();
  const [open, setOpen] = useState(false);

  const mediaPath = data?.entry?.version === entry.version ? (data.mediaPath ?? null) : null;
  if (!isAdmin || mediaPath === null || !hasHighlightMedia(entry)) return null;

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next && data?.pending) dismiss.mutate({ version: entry.version });
  };

  return (
    <>
      <button type="button" className={openButton()} onClick={() => setOpen(true)}>
        <Sparkles className={openButtonIcon()} />
        {t("updates.whatsNew.open")}
      </button>
      <WhatsNewDialog entry={entry} mediaPath={mediaPath} open={open} onOpenChange={handleOpenChange} />
    </>
  );
}
