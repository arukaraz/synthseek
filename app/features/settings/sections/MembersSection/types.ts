import type { inferRouterOutputs } from "@trpc/server";
import type { TFunction } from "i18next";
import type { ReactNode } from "react";

import type { AppRouter } from "@api/__generated__/types";
import type { ColumnDef, SortState } from "@components/ui/Table";

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type MemberListItem = RouterOutputs["users"]["list"][number];
export type PlexImportableUser = RouterOutputs["users"]["plexImportable"][number];
export type RoleValue = MemberListItem["role"];
export type ServerPrivacy = RouterOutputs["privacy"]["overview"]["server"];
export type MemberSignInIdentity = MemberListItem["signInIdentities"][number];
export type OidcConnection = RouterOutputs["settings"]["get"]["connections"]["oidc"];
export type OidcProviderDraft = Pick<
  OidcConnection,
  "enabled" | "issuerUrl" | "clientId" | "clientSecret" | "scopes" | "buttonLabel"
>;
export type OidcTestResult = RouterOutputs["settings"]["testOidc"];
export type OidcTestFailure = NonNullable<OidcTestResult["failure"]>;

export type MembersTab = "members" | "privacy" | "auth";

export interface MembersTabPanelProps {
  tab: MembersTab;
  active: MembersTab;
  label: string;
  onReveal: (tab: MembersTab) => void;
  children: ReactNode;
}

export interface LockedSwitchHintProps {
  locked: boolean;
  hint: string;
  children: ReactNode;
}

export interface MemberSignInChip {
  key: string;
  label: string;
}

export interface MemberSignInCellProps {
  member: MemberListItem;
  oidcLabel: string;
}

export interface OidcTestRowProps {
  dirty: boolean;
  configured: boolean;
  lastPassedAt: string | null;
}

export interface MemberWaysInProps {
  memberId: string;
  oidcLabel: string;
}

export interface RoleOption {
  value: RoleValue;
  label: string;
}

export type MemberSort = SortState;

export interface BuildMemberColumnsArgs {
  t: TFunction<"settings">;
  currentUserId: string | undefined;
  oidcLabel: string;
  onApprove: (member: MemberListItem) => void;
  onReject: (member: MemberListItem) => void;
  decisionPending: boolean;
  presetNeedsAttention: (member: MemberListItem) => boolean;
  selectedIds: Set<string>;
  allSelected: boolean;
  someSelected: boolean;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onEdit: (member: MemberListItem) => void;
  onEditPreset: (member: MemberListItem) => void;
  onDelete: (member: MemberListItem) => void;
}

export type MemberColumns = ColumnDef<MemberListItem>[];

export interface MemberCellProps {
  member: MemberListItem;
}

export interface MemberActionsCellProps {
  member: MemberListItem;
  currentUserId: string | undefined;
  onEdit: () => void;
  onEditPreset: () => void;
  onDelete: () => void;
  onApprove: () => void;
  onReject: () => void;
  decisionPending: boolean;
  presetNeedsAttention: boolean;
}

export interface MembersToolbarProps {
  onCreate: () => void;
  onImport: () => void;
}

export interface BulkEditBarProps {
  count: number;
  isPending: boolean;
  onSetRole: (role: RoleValue) => void;
  onDelete: () => void;
  onClear: () => void;
}

export interface CreateLocalUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface EditUserDialogProps {
  member: MemberListItem | null;
  oidcLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface MemberPresetFollowSummaryProps {
  summary: string;
  hasServerPreset: boolean;
}

export interface MemberRequestPresetDialogProps {
  member: MemberListItem | null;
  onClose: () => void;
}

export interface ImportPlexUsersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
