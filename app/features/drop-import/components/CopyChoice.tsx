"use client";

import { useTranslation } from "react-i18next";

import { useResolveDropImportCollision } from "@hooks/api";

import { collisionQualityLabel } from "../helpers";
import { copyDot, copyGroup, copyOption, copyQuality } from "../styles";
import type { CollisionQuality, CopyChoiceProps, CopyOption } from "../types";

export function CopyChoice({ file, collision }: CopyChoiceProps) {
  const { t } = useTranslation("library");
  const resolve = useResolveDropImportCollision();

  const quality = (value: CollisionQuality | null): string =>
    value === null ? t("dropImport.collision.unknownQuality") : collisionQualityLabel(value);

  const options: CopyOption[] = [
    { choice: "existing", label: t("dropImport.collision.keepOld"), quality: quality(collision.existing) },
    { choice: "mine", label: t("dropImport.collision.useNew"), quality: quality(collision.candidate) },
  ];

  return (
    <div role="group" aria-label={t("dropImport.collision.groupAria")} className={copyGroup()}>
      {options.map((option) => (
        <button
          key={option.choice}
          type="button"
          className={copyOption()}
          aria-label={`${option.label} ${option.quality}`}
          disabled={resolve.isPending}
          onClick={() => resolve.mutate({ fileId: file.id, choice: option.choice })}
        >
          <span className={copyDot()} aria-hidden="true" />
          {option.label}
          <span className={copyQuality()}>{option.quality}</span>
        </button>
      ))}
    </div>
  );
}
