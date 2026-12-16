"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Notice } from "@components/ui/Notice";
import { Spinner } from "@components/ui/Spinner";
import { DataTable } from "@components/ui/Table";
import { ChangeEditionDialog } from "@features/library/components/ChangeEditionDialog";
import { useEditionChanges } from "@hooks/api/queries/useAlbumEditions";
import { PHONE_QUERY } from "@hooks/ui/constants";
import { useMediaQuery } from "@hooks/ui/useMediaQuery";

import { SettingsCard } from "../../components/SettingsCard";
import { buildEditionChangeColumns } from "./editionChangeColumns";
import { EditionChangeList } from "./EditionChangeList";
import { EditionChangeSongs } from "./EditionChangeSongs";
import { toggledIds } from "./helpers";
import { coverArtNote, editionStatus } from "./styles";

export function EditionChangesCard() {
  const { t } = useTranslation("settings");
  const changes = useEditionChanges();
  const phone = useMediaQuery(PHONE_QUERY);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [changingAlbumId, setChangingAlbumId] = useState<string | null>(null);

  const rows = changes.data ?? [];
  const toggle = (id: string) => setExpanded((current) => toggledIds(current, id));
  const columns = buildEditionChangeColumns({ t, expanded, onToggle: toggle, onChange: setChangingAlbumId });

  return (
    <SettingsCard
      title={t("editionChanges.title")}
      description={t("editionChanges.description")}
      anchor="library-edition-changes"
    >
      {changes.isLoading ? (
        <div className={editionStatus()}>
          <Spinner size="sm" label={t("editionChanges.loading")} />
        </div>
      ) : changes.isError ? (
        <Notice variant="danger" title={t("editionChanges.failed")} />
      ) : rows.length === 0 ? (
        <p className={coverArtNote()}>{t("editionChanges.empty")}</p>
      ) : phone ? (
        <EditionChangeList changes={rows} expanded={expanded} onToggle={toggle} onChange={setChangingAlbumId} />
      ) : (
        <DataTable
          data={rows}
          columns={columns}
          getRowId={(change) => change.id}
          fixedLayout
          staggerDelay={0}
          renderExpansion={(change) =>
            expanded.includes(change.id) ? <EditionChangeSongs change={change} showWhen /> : null
          }
        />
      )}
      <p className={coverArtNote()}>{t("editionChanges.note")}</p>
      {changingAlbumId === null ? null : (
        <ChangeEditionDialog albumId={changingAlbumId} onClose={() => setChangingAlbumId(null)} />
      )}
    </SettingsCard>
  );
}
