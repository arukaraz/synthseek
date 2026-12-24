"use client";

import { Copy } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@components/ui/DropdownMenu";

import { CopyFromSources } from "./CopyFromSources";
import { copyMenu, copyTitle } from "./styles";
import type { CopyFromMenuProps } from "./types";

export function CopyFromMenu({ excludeSource, onCopy }: CopyFromMenuProps) {
  const { t } = useTranslation("widgets");
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">
          <Copy />
          {t("neverInclude.copyFrom")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={copyMenu()}>
        <p className={copyTitle()}>{t("neverInclude.copyTitle")}</p>
        {open ? <CopyFromSources excludeSource={excludeSource} onCopy={onCopy} /> : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
