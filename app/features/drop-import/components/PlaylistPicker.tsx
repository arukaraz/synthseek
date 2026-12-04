"use client";

import { useTranslation } from "react-i18next";

import { Checkbox } from "@components/ui/Checkbox";
import { Input } from "@components/ui/Input";

import {
  pickerCount,
  pickerField,
  pickerInclude,
  pickerList,
  pickerName,
  pickerRadio,
  pickerRow,
  pickerSection,
  pickerTitle,
} from "../styles";
import type { PlaylistPickerProps } from "../types";

export function PlaylistPicker({
  playlists,
  target,
  onTargetChange,
  newName,
  onNewNameChange,
  heldCount,
  includeHeld,
  onIncludeHeldChange,
}: PlaylistPickerProps) {
  const { t } = useTranslation("library");
  const isNew = target?.kind === "new";

  return (
    <section aria-labelledby="drop-import-playlist" className={pickerSection()}>
      <h3 id="drop-import-playlist" className={pickerTitle()}>
        {t("dropImport.playlist.title")}
      </h3>
      <div role="radiogroup" aria-labelledby="drop-import-playlist" className={pickerList()}>
        {playlists.map((playlist) => {
          const checked = target?.kind === "existing" && target.id === playlist.id;
          return (
            <button
              key={playlist.id}
              type="button"
              role="radio"
              aria-checked={checked}
              className={pickerRow({ checked })}
              onClick={() => onTargetChange({ kind: "existing", id: playlist.id, name: playlist.name })}
            >
              <span className={pickerRadio({ checked })} aria-hidden="true" />
              <span className={pickerName()}>{playlist.name}</span>
              <span className={pickerCount()}>{playlist.total_tracks}</span>
            </button>
          );
        })}
        <button
          type="button"
          role="radio"
          aria-checked={isNew}
          className={pickerRow({ checked: isNew })}
          onClick={() => onTargetChange({ kind: "new" })}
        >
          <span className={pickerRadio({ checked: isNew })} aria-hidden="true" />
          <span className={pickerName()}>{t("dropImport.playlist.new")}</span>
        </button>
      </div>

      {isNew ? (
        <label className={pickerField()}>
          {t("dropImport.playlist.name")}
          <Input value={newName} onChange={(event) => onNewNameChange(event.target.value)} />
        </label>
      ) : null}

      {heldCount > 0 ? (
        <label className={pickerInclude()}>
          <Checkbox checked={includeHeld} onCheckedChange={(next) => onIncludeHeldChange(next === true)} />
          {t("dropImport.playlist.includeHeld", { count: heldCount })}
        </label>
      ) : null}
    </section>
  );
}
