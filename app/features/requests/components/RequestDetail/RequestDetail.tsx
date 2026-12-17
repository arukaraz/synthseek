"use client";

import { EmptyState } from "@components/ui/EmptyState";
import { useRequestDetail } from "@hooks/api";
import { Inbox } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { detailRows } from "./helpers";
import { RequestDetailBody } from "./RequestDetailBody";
import { RequestDetailHero } from "./RequestDetailHero";
import { detailContainer } from "./styles";
import type { RequestDetailProps } from "./types";

export function RequestDetail({ request, onBack }: RequestDetailProps) {
  const { t } = useTranslation("requests");
  const {
    data: detail,
    isError,
    refetch,
  } = useRequestDetail({
    id: request?.id ?? null,
    contentType: request?.contentType ?? null,
  });

  const isCurrent = detail?.id === request?.id && detail !== undefined && detail !== null;
  const current = isCurrent ? detail : null;
  const own = useMemo(() => current?.tracks ?? [], [current]);
  const { rows, homes } = useMemo(
    () => detailRows(current?.tracks ?? [], current?.linked_tracks ?? [], current),
    [current]
  );

  if (!request) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <EmptyState icon={Inbox} title={t("emptyState.selectTitle")} description={t("emptyState.selectDescription")} />
      </div>
    );
  }

  const tracksUnavailable = (isError || detail === null) && !isCurrent;
  const isResolvingTracks = !tracksUnavailable && !isCurrent;

  return (
    <div className={detailContainer()} data-cy="request-detail">
      <RequestDetailHero request={request} tracks={own} onBack={onBack} />
      <RequestDetailBody
        key={request.id}
        request={request}
        tracks={rows}
        homes={homes}
        isResolving={isResolvingTracks}
        hasFailed={tracksUnavailable}
        onRetryLoad={() => void refetch()}
      />
    </div>
  );
}
