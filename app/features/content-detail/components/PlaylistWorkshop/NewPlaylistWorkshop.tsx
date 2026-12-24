"use client";

import { usePlaylistDetail } from "@hooks/api/queries/content-detail";
import { browserTimeZone } from "@utils/time-zone";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { failedToLoad } from "../../helpers";
import { cloneInitial, newPlaylistInitial } from "./helpers";
import { NewPlaylistForm } from "./NewPlaylistForm";
import type { NewPlaylistWorkshopProps } from "./types";
import { WorkshopHeader } from "./WorkshopHeader";
import { WorkshopLayout } from "./WorkshopLayout";

export function NewPlaylistWorkshop({ sourceId, ...props }: NewPlaylistWorkshopProps) {
  const { t } = useTranslation("contentDetail");
  const sourceQuery = usePlaylistDetail({ playlistId: sourceId ?? "", enabled: sourceId !== null });
  const source = sourceQuery.data;
  const [timeZone] = useState(browserTimeZone);

  if (sourceId === null) return <NewPlaylistForm {...props} initial={newPlaylistInitial(timeZone)} />;

  if (!source) {
    return (
      <WorkshopLayout
        initialTab="details"
        failed={failedToLoad(sourceQuery)}
        header={
          <WorkshopHeader
            name={t("workshop.newName")}
            cover={null}
            trackCount={0}
            minutes={0}
            inLibrary={0}
            onExit={props.onExit}
          />
        }
        details={null}
        main={null}
        side={null}
      />
    );
  }

  return <NewPlaylistForm key={source.id} {...props} initial={cloneInitial(source, timeZone)} />;
}
