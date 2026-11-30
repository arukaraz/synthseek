"use client";

import { Button } from "@components/ui/Button";
import { DialogFooter } from "@components/ui/Dialog";
import { Input } from "@components/ui/Input";
import { useUpdateStation } from "@hooks/api/mutations/internet-radio/useUpdateStation";
import type { StationRefusal } from "@hooks/api/queries/internet-radio/types";
import { useId, useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";

import { detachesFromDirectory, stationUpdateInputOf } from "./helpers";
import { RefusalNotice } from "./RefusalNotice";
import { dialogActions, directoryNote, fieldLabel, fieldStack, stationDialogBody } from "./styles";
import type { EditStationFormProps, StationUpdateDraft } from "./types";

export function EditStationForm({ station, onClose }: EditStationFormProps) {
  const { t } = useTranslation(["library", "common"]);
  const nameId = useId();
  const addressId = useId();
  const [draft, setDraft] = useState<StationUpdateDraft>({ name: station.name, address: station.streamUrl });
  const [refusal, setRefusal] = useState<StationRefusal | null>(null);
  const update = useUpdateStation();
  const input = stationUpdateInputOf(station, draft);
  const complete = draft.name.trim().length > 0 && draft.address.trim().length > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (input === null || !complete) return;
    setRefusal(null);
    update.mutate(input, {
      onSuccess: (result) => {
        if (result.kind === "updated") onClose();
        else setRefusal(result.reason);
      },
    });
  };

  return (
    <form className={stationDialogBody()} onSubmit={handleSubmit}>
      <div className={fieldStack()}>
        <label htmlFor={nameId} className={fieldLabel()}>
          {t("library:stations.edit.name")}
        </label>
        <Input
          id={nameId}
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          autoComplete="off"
        />
      </div>
      <div className={fieldStack()}>
        <label htmlFor={addressId} className={fieldLabel()}>
          {t("library:stations.edit.address")}
        </label>
        <Input
          id={addressId}
          value={draft.address}
          onChange={(event) => setDraft({ ...draft, address: event.target.value })}
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
        />
        {detachesFromDirectory(station, draft.address) ? (
          <p className={directoryNote()}>{t("library:stations.edit.detach")}</p>
        ) : null}
      </div>
      {refusal === null ? null : <RefusalNotice reason={refusal} />}
      <DialogFooter className={dialogActions()}>
        <Button type="button" variant="ghost" onClick={onClose}>
          {t("common:cancel")}
        </Button>
        <Button type="submit" disabled={input === null || !complete || update.isPending}>
          {t("library:stations.edit.save")}
        </Button>
      </DialogFooter>
    </form>
  );
}
