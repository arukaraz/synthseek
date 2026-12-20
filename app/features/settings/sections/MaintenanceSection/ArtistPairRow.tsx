"use client";

import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { useKeepArtistPairApart, useMergeArtistPair } from "@hooks/api/mutations/library/useArtistPairActions";

import { dupCard } from "../../styles";
import { mergeIntoLabel } from "./helpers";
import { PairedArtistColumn } from "./PairedArtistColumn";
import { artistPairActions, artistPairBody, artistPairColumns, artistPairReason } from "./styles";
import type { ArtistPairRowProps } from "./types";

export function ArtistPairRow({ pair }: ArtistPairRowProps) {
  const { t } = useTranslation("settings");
  const merge = useMergeArtistPair();
  const keepApart = useKeepArtistPairApart();
  const busy = merge.isPending || keepApart.isPending;
  const mergeInto = (survivorId: string) => merge.mutate({ pairId: pair.id, survivorId });

  return (
    <div className={dupCard()}>
      <div className={artistPairBody()}>
        <p className={artistPairReason()}>{t(`libraryScan.artistPairs.reasons.${pair.reason}`)}</p>
        <div className={artistPairColumns()}>
          <PairedArtistColumn artist={pair.first} />
          <PairedArtistColumn artist={pair.second} />
        </div>
        <div className={artistPairActions()}>
          {busy ? <Loader2 className="text-fg/55 size-4 animate-spin" aria-hidden /> : null}
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => mergeInto(pair.first.id)}>
            {mergeIntoLabel(pair.first, pair.second, t)}
          </Button>
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => mergeInto(pair.second.id)}>
            {mergeIntoLabel(pair.second, pair.first, t)}
          </Button>
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => keepApart.mutate({ pairId: pair.id })}>
            {t("libraryScan.artistPairs.keepApart")}
          </Button>
        </div>
      </div>
    </div>
  );
}
