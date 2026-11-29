"use client";

import { Button } from "@components/ui/Button";
import { Input } from "@components/ui/Input";
import { CircleAlert, Link2 } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";

import { linkBox, linkError, linkErrorIcon, linkForm, linkIcon, linkInput } from "../styles";
import type { LinkFormProps } from "../types";

export function LinkForm({ providerName, link, reading, failure, onLinkChange, onSubmit }: LinkFormProps) {
  const { t } = useTranslation("library");
  const fieldId = useId();
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (failure) field.current?.focus();
  }, [failure]);

  return (
    <>
      <form
        className={linkForm()}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <label htmlFor={fieldId} className="sr-only">
          {t("librarySource.linkImport.linkLabel")}
        </label>
        <div className={linkBox()}>
          <Link2 className={linkIcon()} aria-hidden="true" />
          <Input
            id={fieldId}
            ref={field}
            className={linkInput()}
            type="text"
            inputMode="url"
            value={link}
            disabled={reading}
            autoComplete="off"
            spellCheck={false}
            placeholder={t("librarySource.link.placeholder", { provider: providerName })}
            onChange={(event) => onLinkChange(event.target.value)}
          />
        </div>
        <Button type="submit" disabled={reading || link.trim() === ""}>
          {t("librarySource.link.load")}
        </Button>
      </form>
      {failure ? (
        <p role="alert" className={linkError()}>
          <CircleAlert className={linkErrorIcon()} aria-hidden="true" />
          {failure.description ?? failure.title}
        </p>
      ) : null}
    </>
  );
}
