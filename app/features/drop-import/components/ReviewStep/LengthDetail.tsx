"use client";

import { Disc3 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";

import { detailsHint } from "../../styles";
import { FileHead } from "./FileHead";
import { albumHolding, lengthHint } from "./helpers";
import { PickingDetail } from "./PickingDetail";
import { PickOrFill } from "./PickOrFill";
import { actions } from "./styles";
import type { FileDeskProps } from "./types";

export function LengthDetail({ file, desk }: FileDeskProps) {
  const { t } = useTranslation("library");
  const album = albumHolding(desk.model, file);

  if (file.identity_conflict === null) return <PickingDetail file={file} desk={desk} />;

  return (
    <>
      <FileHead file={file} />
      <p className={detailsHint()}>{lengthHint(file, t)}</p>
      <PickOrFill file={file} desk={desk} hint={t("dropImport.length.pick")} closable={false} />
      {album === null ? null : (
        <div className={actions()}>
          <Button variant="ghost" size="sm" onClick={() => desk.select(album.key)}>
            <Disc3 aria-hidden />
            {t("dropImport.length.openAlbum", { album: album.title })}
          </Button>
        </div>
      )}
    </>
  );
}
