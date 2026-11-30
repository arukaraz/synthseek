"use client";

import { Button } from "@components/ui/Button";
import { Input } from "@components/ui/Input";
import { Notice } from "@components/ui/Notice";
import { useAddStationFromAddress } from "@hooks/api/mutations/internet-radio/useAddStationFromAddress";
import { useCheckStationAddress } from "@hooks/api/mutations/internet-radio/useCheckStationAddress";
import type { FoundAddress, StationRefusal } from "@hooks/api/queries/internet-radio/types";
import { useId, useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";

import { addressHostOf, stationFormatLabel } from "./helpers";
import { RefusalNotice } from "./RefusalNotice";
import {
  addressField,
  addressRow,
  dialogActions,
  fieldLabel,
  fieldStack,
  foundBlock,
  stationDialogPanel,
} from "./styles";
import type { AddressTabProps } from "./types";

export function AddressTab({ onAdded }: AddressTabProps) {
  const { t } = useTranslation("library");
  const addressId = useId();
  const nameId = useId();
  const [address, setAddress] = useState("");
  const [name, setName] = useState("");
  const [found, setFound] = useState<FoundAddress | null>(null);
  const [refusal, setRefusal] = useState<StationRefusal | null>(null);
  const check = useCheckStationAddress();
  const add = useAddStationFromAddress();
  const typed = address.trim();

  const handleAddressChange = (next: string) => {
    check.reset();
    setAddress(next);
    setFound(null);
    setRefusal(null);
  };

  const handleCheck = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (typed.length === 0) return;
    setRefusal(null);
    check.mutate(
      { streamUrl: typed },
      {
        onSuccess: (result) => {
          if (result.kind === "refused") {
            setFound(null);
            setRefusal(result.reason);
            return;
          }
          setFound(result);
          setName(result.name ?? addressHostOf(result.streamUrl));
        },
      }
    );
  };

  const handleAdd = () => {
    if (found === null) return;
    setRefusal(null);
    add.mutate(
      { streamUrl: found.streamUrl, name: name.trim() || undefined },
      {
        onSuccess: (result) => {
          if (result.kind === "added") onAdded();
          else setRefusal(result.reason);
        },
      }
    );
  };

  return (
    <div className={stationDialogPanel()}>
      <form className={fieldStack()} onSubmit={handleCheck}>
        <label htmlFor={addressId} className={fieldLabel()}>
          {t("stations.add.address.label")}
        </label>
        <div className={addressRow()}>
          <div className={addressField()}>
            <Input
              id={addressId}
              value={address}
              onChange={(event) => handleAddressChange(event.target.value)}
              placeholder={t("stations.add.address.placeholder")}
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <Button type="submit" size="sm" disabled={check.isPending || typed.length === 0}>
            {t(check.isPending ? "stations.add.address.checking" : "stations.add.address.check")}
          </Button>
        </div>
      </form>

      {refusal === null ? null : <RefusalNotice reason={refusal} />}

      {found === null ? null : (
        <div className={foundBlock()}>
          <Notice variant="success" title={t("stations.add.address.found")}>
            {stationFormatLabel(found, t, false)}
          </Notice>
          <div className={fieldStack()}>
            <label htmlFor={nameId} className={fieldLabel()}>
              {t("stations.add.address.nameLabel")}
            </label>
            <Input id={nameId} value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" />
          </div>
          <div className={dialogActions()}>
            <Button type="button" onClick={handleAdd} disabled={add.isPending}>
              {t("stations.add.address.submit")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
