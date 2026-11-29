"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ProviderMark, providerTone } from "@components/LibrarySourceModal";
import { Button } from "@components/ui/Button";
import { InlineError } from "@components/ui/InlineError";
import { Notice } from "@components/ui/Notice";
import { useOidcLinkStart } from "@hooks/api/mutations/auth/useOidcFlow";
import { useUnlinkIdentity } from "@hooks/api/mutations/auth/useSignInIdentityMutations";
import { usePlaybackSourceAccounts } from "@hooks/api";
import { useSignInIdentities } from "@hooks/api/queries/useSignInIdentities";
import { useSignInMethods } from "@hooks/api/queries/useSignInMethods";
import { cn } from "@utils/cn";
import { confirm } from "@utils/confirm";

import { SERVICES_HREF, SIGN_IN_ANCHOR } from "../constants";
import { identityOf } from "../helpers";
import { useLinkCallback } from "../hooks/useLinkCallback";
import { accountChip, signInChip, signInGroup, signInNote } from "../styles";
import type { SignInIdentityView } from "../types";
import { LinkJellyfinDialog } from "./LinkJellyfinDialog";
import { SignInAccountRow } from "./SignInAccountRow";

export function SignInAccountRows() {
  const { t } = useTranslation("settings");
  const identitiesQuery = useSignInIdentities();
  const methods = useSignInMethods();
  const sourceAccounts = usePlaybackSourceAccounts();
  const linkOidc = useOidcLinkStart();
  const unlink = useUnlinkIdentity();
  const callback = useLinkCallback();
  const [jellyfinOpen, setJellyfinOpen] = useState(false);

  const data = identitiesQuery.data;
  if (!data) return null;

  const oidcMethod = methods.data?.methods.find((method) => method.id === "oidc") ?? null;
  const oidcLabel = oidcMethod?.label ?? t("members.signsIn.oidcFallback");
  const jellyfinLabel = t("members.signsIn.jellyfin");
  const oidc = identityOf(data.identities, "oidc");
  const jellyfin = identityOf(data.identities, "jellyfin");
  const jellyfinAvailable =
    methods.data?.methods.some((method) => method.id === "jellyfin") === true ||
    (sourceAccounts.data ?? []).some((account) => account.server === "jellyfin");
  const showsOidc = oidc !== null || oidcMethod !== null;
  const showsJellyfin = jellyfin !== null || jellyfinAvailable;
  const lastWayIn = !data.hasPassword && data.identities.length === 1;

  const statusOf = (identity: SignInIdentityView | null) => {
    if (identity === null) return t("profile.signIn.notLinked");
    const name = identity.username ?? identity.email;
    return name ? t("profile.signIn.linkedAs", { name }) : t("profile.signIn.linked");
  };

  const handleUnlink = async (identity: SignInIdentityView, method: string) => {
    const confirmed = await confirm({
      title: t("profile.signIn.unlinkTitle", { method }),
      message: t("profile.signIn.unlinkMessage", { method }),
      variant: "danger",
      confirmText: t("profile.signIn.unlinkConfirm"),
    });
    if (confirmed) unlink.mutate({ identityId: identity.id });
  };

  const unlinkButton = (identity: SignInIdentityView, method: string) =>
    lastWayIn ? null : (
      <Button
        variant="outline"
        size="sm"
        onClick={() => void handleUnlink(identity, method)}
        disabled={unlink.isPending}
        aria-label={t("profile.signIn.unlinkLabel", { method })}
      >
        {t("profile.signIn.unlink")}
      </Button>
    );

  const linkLabel = (method: string) => t("profile.signIn.linkLabel", { method });

  if (!showsOidc && !showsJellyfin && !callback.linked && callback.failure === null) return null;

  return (
    <div className={signInGroup()} data-anchor-target={SIGN_IN_ANCHOR}>
      {callback.linked ? (
        <Notice variant="success" title={t("profile.signIn.linkedNotice", { method: oidcLabel })} />
      ) : null}
      {callback.failure ? (
        <Notice variant="danger" title={callback.failure.title}>
          {callback.failure.description}
        </Notice>
      ) : null}

      {showsOidc ? (
        <SignInAccountRow
          name={t("profile.signIn.name", { method: oidcLabel })}
          status={statusOf(oidc)}
          mark={
            <span className={cn(accountChip(), signInChip())}>
              <KeyRound size={18} aria-hidden />
            </span>
          }
        >
          {oidc !== null ? (
            unlinkButton(oidc, oidcLabel)
          ) : (
            <Button
              size="sm"
              onClick={() => linkOidc.mutate({ returnTo: SERVICES_HREF })}
              disabled={linkOidc.isPending || linkOidc.isSuccess}
              aria-label={linkLabel(oidcLabel)}
            >
              {t("profile.signIn.link")}
            </Button>
          )}
        </SignInAccountRow>
      ) : null}

      {showsJellyfin ? (
        <SignInAccountRow
          name={t("profile.signIn.name", { method: jellyfinLabel })}
          status={statusOf(jellyfin)}
          mark={
            <span className={cn(accountChip(), providerTone({ provider: "jellyfin" }))}>
              <ProviderMark provider="jellyfin" size={18} />
            </span>
          }
        >
          {jellyfin !== null ? (
            unlinkButton(jellyfin, jellyfinLabel)
          ) : (
            <Button size="sm" onClick={() => setJellyfinOpen(true)} aria-label={linkLabel(jellyfinLabel)}>
              {t("profile.signIn.link")}
            </Button>
          )}
        </SignInAccountRow>
      ) : null}

      {lastWayIn && (oidc !== null || jellyfin !== null) ? (
        <p className={signInNote()}>{t("profile.signIn.lastWayIn")}</p>
      ) : null}
      <InlineError error={unlink.error} />

      <LinkJellyfinDialog open={jellyfinOpen} onOpenChange={setJellyfinOpen} />
    </div>
  );
}
