"use client";

import { Blocks } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { BoardSettingsEditor } from "@features/discover/components/BoardSettings/BoardSettingsEditor";

import { SettingsCard } from "../../components/SettingsCard";
import { manageWidgetsButton } from "./styles";

export function BoardTab() {
  const { t } = useTranslation("settings");
  const [managingWidgets, setManagingWidgets] = useState(false);

  return (
    <SettingsCard
      title={t("general.board.title")}
      description={t("general.board.description")}
      anchor="board"
      trailing={
        <Button className={manageWidgetsButton()} onClick={() => setManagingWidgets(true)}>
          <Blocks className="size-4" aria-hidden />
          {t("general.board.manageWidgets")}
        </Button>
      }
    >
      <BoardSettingsEditor managingWidgets={managingWidgets} onWidgetsClose={() => setManagingWidgets(false)} />
    </SettingsCard>
  );
}
