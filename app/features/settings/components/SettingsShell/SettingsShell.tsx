"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useUrlParam } from "@hooks/ui/useUrlParam";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { cn } from "@utils/cn";

import { SETTINGS_ROOT, SETTINGS_SEARCH_PARAM } from "../../constants";
import { isAdminOnlySettingsPath } from "../../helpers";
import { useSettingsShortcuts } from "../../hooks/useSettingsShortcuts";
import { contentScroll, layoutRoot, pageColumn } from "../../styles";
import { SettingsAccessDenied } from "../SettingsAccessDenied";
import { bottomDock, SettingsBottomDockProvider } from "../SettingsBottomDock";
import { PageSaveBar, SettingsSaveScope } from "../SettingsSaveScope";
import { SEARCH_INPUT_ID, SettingsPalette } from "../SettingsSearch";
import { SettingsSidebar } from "../SettingsSidebar";
import type { SettingsShellProps } from "./types";

export function SettingsShell({ children }: SettingsShellProps) {
  const pathname = usePathname();
  const { isAdmin, isLoading } = useAuthContext();
  const [query, setQuery] = useState("");
  const [linkedQuery, setLinkedQuery] = useUrlParam(SETTINGS_SEARCH_PARAM, { defaultValue: "" });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [dock, setDock] = useState<HTMLDivElement | null>(null);
  const isRoot = pathname === SETTINGS_ROOT;
  const blocked = !isLoading && !isAdmin && isAdminOnlySettingsPath(pathname);

  const linkedHere = isRoot ? linkedQuery : "";

  useEffect(() => {
    if (linkedHere) setQuery(linkedHere);
  }, [linkedHere]);

  const changeQuery = (next: string) => {
    setQuery(next);
    if (linkedHere) setLinkedQuery(null);
  };

  useSettingsShortcuts({
    onPalette: () => setPaletteOpen(true),
    onSearch: () => document.getElementById(SEARCH_INPUT_ID)?.focus(),
  });

  return (
    <SettingsSaveScope>
      <div className={layoutRoot()}>
        <SettingsSidebar className={cn(isRoot ? "flex" : "hidden md:flex")} query={query} onQueryChange={changeQuery} />
        <div data-testid="settings-content" className={cn(contentScroll(), isRoot ? "hidden md:flex" : "flex")}>
          <SettingsBottomDockProvider dock={dock}>
            <div className={pageColumn()}>{blocked ? <SettingsAccessDenied /> : children}</div>
          </SettingsBottomDockProvider>
          <div className={bottomDock()}>
            <div ref={setDock} />
            <PageSaveBar />
          </div>
        </div>
      </div>
      <SettingsPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </SettingsSaveScope>
  );
}
