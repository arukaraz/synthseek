import { ChevronDown, ChevronUp } from "lucide-react";

import { Button } from "@components/ui/Button";
import type { ColumnDef } from "@components/ui/Table";
import type { EditionChange } from "@hooks/api/queries/library/types";

import { EDITION_CHANGE_WHY_KEYS } from "./constants";
import { editionLabel } from "./helpers";
import { editionActions, editionCount, editionFrom, editionName, editionTo, editionToggle, editionWhy } from "./styles";
import type { EditionChangeColumnsArgs } from "./types";

export function buildEditionChangeColumns({
  t,
  expanded,
  onToggle,
  onChange,
}: EditionChangeColumnsArgs): ColumnDef<EditionChange>[] {
  return [
    {
      key: "toggle",
      header: <span className="sr-only">{t("editionChanges.columns.toggle")}</span>,
      className: "w-10",
      cell: (change) => {
        const open = expanded.includes(change.id);
        const Icon = open ? ChevronUp : ChevronDown;
        return (
          <button
            type="button"
            className={editionToggle()}
            aria-expanded={open}
            aria-label={t(open ? "editionChanges.hide" : "editionChanges.show", { name: change.to.name })}
            onClick={() => onToggle(change.id)}
          >
            <Icon aria-hidden />
          </button>
        );
      },
    },
    {
      key: "album",
      header: t("editionChanges.columns.album"),
      cell: (change) => <span className={editionName()}>{change.to.name}</span>,
    },
    {
      key: "was",
      header: t("editionChanges.columns.was"),
      className: "w-44",
      cell: (change) => (
        <span className={editionFrom()} title={editionLabel(change.from, t)}>
          {editionLabel(change.from, t)}
        </span>
      ),
    },
    {
      key: "now",
      header: t("editionChanges.columns.now"),
      className: "w-44",
      cell: (change) => (
        <span className={editionTo()} title={editionLabel(change.to, t)}>
          {editionLabel(change.to, t)}
        </span>
      ),
    },
    {
      key: "songs",
      header: t("editionChanges.columns.songs"),
      className: "w-16 text-right",
      cell: (change) => <span className={editionCount()}>{change.moves.length}</span>,
    },
    {
      key: "why",
      header: t("editionChanges.columns.why"),
      className: "hidden w-40 md:table-cell",
      cell: (change) => <span className={editionWhy()}>{t(EDITION_CHANGE_WHY_KEYS[change.reason])}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only">{t("editionChanges.columns.actions")}</span>,
      className: "w-28",
      cell: (change) =>
        change.to.albumId === null ? null : (
          <div className={editionActions()}>
            <Button
              variant="secondary"
              size="sm"
              aria-label={t("editionChanges.changeLabel", { name: change.to.name })}
              onClick={() => {
                if (change.to.albumId !== null) onChange(change.to.albumId);
              }}
            >
              {t("editionChanges.change")}
            </Button>
          </div>
        ),
    },
  ];
}
