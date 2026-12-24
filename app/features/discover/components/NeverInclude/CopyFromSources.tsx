"use client";

import { LayoutGrid, ListMusic } from "lucide-react";
import { useTranslation } from "react-i18next";

import { DropdownMenuItem, DropdownMenuLabel } from "@components/ui/DropdownMenu";

import { useNeverSources } from "../../hooks/useNeverSources";
import { neverCount } from "./helpers";
import { copyCount, copyName, copyNone } from "./styles";
import type { CopyFromMenuProps } from "./types";

export function CopyFromSources({ excludeSource, onCopy }: CopyFromMenuProps) {
  const { t } = useTranslation("widgets");
  const { playlists, widgets } = useNeverSources(excludeSource);
  const groups = [
    { key: "playlists", icon: ListMusic, sources: playlists },
    { key: "widgets", icon: LayoutGrid, sources: widgets },
  ] as const;

  if (playlists.length === 0 && widgets.length === 0) return <p className={copyNone()}>{t("neverInclude.copyNone")}</p>;

  return (
    <>
      {groups.map(({ key, icon: Icon, sources }) =>
        sources.length === 0 ? null : (
          <div key={key}>
            <DropdownMenuLabel>{t(`neverInclude.sources.${key}`)}</DropdownMenuLabel>
            {sources.map((source) => (
              <DropdownMenuItem key={source.id} onSelect={() => onCopy(source.never)}>
                <Icon aria-hidden />
                <span className={copyName()}>{source.name}</span>
                <span className={copyCount()}>{neverCount(source.never)}</span>
              </DropdownMenuItem>
            ))}
          </div>
        )
      )}
    </>
  );
}
