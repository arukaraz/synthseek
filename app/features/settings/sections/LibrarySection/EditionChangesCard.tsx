"use client";

import { History } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { Notice } from "@components/ui/Notice";
import { SegmentedControl } from "@components/ui/SegmentedControl";
import { Spinner } from "@components/ui/Spinner";
import { ChangeEditionDialog } from "@features/library/components/ChangeEditionDialog";
import type { EditionChangeFilter } from "@hooks/api/queries/library/types";
import { useEditionChanges } from "@hooks/api/queries/useAlbumEditions";

import { SettingsCard } from "../../components/SettingsCard";
import { emptyPanel } from "../../styles";
import { EDITION_CHANGE_FILTERS, EDITION_CHANGE_GROUP_KEYS } from "./constants";
import { EditionChangeRow } from "./EditionChangeRow";
import { editionChangeDays, toggledIds } from "./helpers";
import {
  editionDays,
  editionDayTitle,
  editionEmptyIcon,
  editionEmptyText,
  editionEmptyTitle,
  editionMore,
  editionNote,
  editionStatus,
} from "./styles";

export function EditionChangesCard() {
  const { t } = useTranslation("settings");
  const [filter, setFilter] = useState<EditionChangeFilter>("all");
  const changes = useEditionChanges(filter);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [changingAlbumId, setChangingAlbumId] = useState<string | null>(null);
  const [heldChanges, setHeldChanges] = useState(false);

  if (!heldChanges && changes.changes.length > 0) setHeldChanges(true);

  const toggle = (id: string) => setExpanded((current) => toggledIds(current, id));
  const filtering = filter !== "all" || heldChanges;
  const days = editionChangeDays(changes.changes, new Date());

  const body = () => {
    if (changes.isLoading) {
      return (
        <div className={editionStatus()}>
          <Spinner size="sm" label={t("editionChanges.loading")} />
        </div>
      );
    }
    if (changes.isError && changes.changes.length === 0) {
      return <Notice variant="danger" title={t("editionChanges.failed")} />;
    }
    if (changes.changes.length === 0 && filter === "all") {
      return (
        <div className={emptyPanel()}>
          <History aria-hidden className={editionEmptyIcon()} />
          <span className={editionEmptyTitle()}>{t("editionChanges.empty")}</span>
          <span className={editionEmptyText()}>{t("editionChanges.emptyHint")}</span>
        </div>
      );
    }
    if (changes.changes.length === 0) return <p className={editionNote()}>{t("editionChanges.noneOfKind")}</p>;
    return (
      <div className={editionDays()}>
        {days.map((day) => (
          <section key={day.group} aria-label={t(EDITION_CHANGE_GROUP_KEYS[day.group])}>
            <h3 className={editionDayTitle()}>{t(EDITION_CHANGE_GROUP_KEYS[day.group])}</h3>
            <ul>
              {day.changes.map((change) => (
                <EditionChangeRow
                  key={change.id}
                  change={change}
                  open={expanded.includes(change.id)}
                  onToggle={toggle}
                  onChange={setChangingAlbumId}
                />
              ))}
            </ul>
          </section>
        ))}
        {changes.isFetchNextPageError ? <Notice variant="danger" title={t("editionChanges.moreFailed")} /> : null}
        {changes.hasNextPage ? (
          <div className={editionMore()}>
            <Button variant="secondary" size="sm" disabled={changes.isFetchingNextPage} onClick={changes.fetchNextPage}>
              {changes.isFetchingNextPage ? t("editionChanges.loadingMore") : t("editionChanges.showMore")}
            </Button>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <SettingsCard
      title={t("editionChanges.title")}
      description={t("editionChanges.description")}
      anchor="library-edition-changes"
      trailing={
        filtering ? (
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            ariaLabel={t("editionChanges.filter.label")}
            options={EDITION_CHANGE_FILTERS.map((option) => ({ value: option.value, label: t(option.labelKey) }))}
          />
        ) : null
      }
    >
      {body()}
      <p className={editionNote()}>{t("editionChanges.note")}</p>
      {changingAlbumId === null ? null : (
        <ChangeEditionDialog albumId={changingAlbumId} onClose={() => setChangingAlbumId(null)} />
      )}
    </SettingsCard>
  );
}
