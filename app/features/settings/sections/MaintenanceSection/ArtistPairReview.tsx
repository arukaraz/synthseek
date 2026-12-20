"use client";

import { Loader2, SkipForward } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { artistTarget } from "@features/content-detail";
import { useContentRequestFlow } from "@features/search/components/ContentRequestFlow";
import { useKeepArtistPairApart, useMergeArtistPair } from "@hooks/api/mutations/library/useArtistPairActions";
import { useResolveArtistAndOpen } from "@hooks/ui/useResolveArtistAndOpen";

import { ArtistPairPanel } from "./ArtistPairPanel";
import { pairedArtistLabel, pairedCatalogId } from "./helpers";
import {
  artistPairActions,
  artistPairPanels,
  artistPairReason,
  artistPairReasonPill,
  artistPairReasonText,
  artistPairReview,
} from "./styles";
import type { ArtistPairReviewProps, PairSide } from "./types";

export function ArtistPairReview({ pair, onSkip }: ArtistPairReviewProps) {
  const { t } = useTranslation("settings");
  const { openForTarget } = useContentRequestFlow();
  const openArtistByName = useResolveArtistAndOpen();
  const merge = useMergeArtistPair();
  const keepApart = useKeepArtistPairApart();
  const busy = merge.isPending || keepApart.isPending;
  const sides: readonly PairSide[] = [
    { artist: pair.first, other: pair.second },
    { artist: pair.second, other: pair.first },
  ];

  return (
    <div className={artistPairReview()}>
      <div className={artistPairReason()}>
        <span className={artistPairReasonPill()}>{t(`libraryScan.artistPairs.reasonsShort.${pair.reason}`)}</span>
        <span className={artistPairReasonText()}>{t(`libraryScan.artistPairs.reasons.${pair.reason}`)}</span>
      </div>
      <div className={artistPairPanels()}>
        {sides.map(({ artist, other }) => {
          const label = pairedArtistLabel(artist, other, t);
          const catalogArtistId = pairedCatalogId(artist);
          return (
            <ArtistPairPanel
              key={artist.id}
              artist={artist}
              label={label}
              keepHint={t("libraryScan.artistPairs.keepLabel", {
                name: label,
                other: pairedArtistLabel(other, artist, t),
              })}
              busy={busy}
              onOpen={() =>
                catalogArtistId === null
                  ? void openArtistByName(artist.name)
                  : openForTarget(artistTarget({ id: catalogArtistId, name: artist.name, cover: null }))
              }
              onKeep={() => merge.mutate({ pairId: pair.id, survivorId: artist.id })}
            />
          );
        })}
      </div>
      <div className={artistPairActions()}>
        {busy ? <Loader2 className="text-fg/55 size-4 animate-spin" aria-hidden /> : null}
        <Button variant="ghost" size="sm" disabled={busy} onClick={onSkip}>
          <SkipForward aria-hidden />
          {t("libraryScan.artistPairs.skip")}
        </Button>
        <Button variant="secondary" size="sm" disabled={busy} onClick={() => keepApart.mutate({ pairId: pair.id })}>
          {t("libraryScan.artistPairs.keepApart")}
        </Button>
      </div>
    </div>
  );
}
