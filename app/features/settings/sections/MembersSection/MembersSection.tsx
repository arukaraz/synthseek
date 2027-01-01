"use client";

import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { DataTable } from "@components/ui/Table";
import { Pagination } from "@components/ui/Pagination";
import { SegmentTabs } from "@components/ui/SegmentTabs";
import { useClientPagination } from "@hooks/ui/useClientPagination";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { confirm } from "@utils/confirm";
import { useUsers } from "@hooks/api/queries/useUsers";
import { useDeleteUser } from "@hooks/api/mutations/users/useDeleteUser";
import { useBulkUpdateRole } from "@hooks/api/mutations/users/useBulkUpdateRole";
import { useBulkDeleteUsers } from "@hooks/api/mutations/users/useBulkDeleteUsers";
import { useApproveMember, useRejectMember } from "@hooks/api/mutations/users/useMemberSignIn";
import { useSettings } from "@hooks/api/queries/useSettings";

import { AttentionDot } from "../../components/AttentionDot";
import { SettingsCard } from "../../components/SettingsCard";
import { SettingsPageHeader } from "../../components/SettingsPageHeader";
import { SETTINGS_PAGE_BY_ID } from "../../constants";
import { usePresetAttention } from "../../hooks/usePresetAttention";
import { contentRoot, emptyPanel } from "../../styles";
import { ApprovalCard } from "./components/ApprovalCard";
import { BulkEditBar } from "./components/BulkEditBar";
import { CreateLocalUserDialog } from "./components/CreateLocalUserDialog";
import { EditUserDialog } from "./components/EditUserDialog";
import { MemberRequestPresetDialog } from "./components/MemberRequestPresetDialog";
import { ImportPlexUsersDialog } from "./components/ImportPlexUsersDialog";
import { MembersPrivacyCard } from "./components/MembersPrivacyCard";
import { MembersTabPanel } from "./components/MembersTabPanel";
import { MembersToolbar } from "./components/MembersToolbar";
import { OidcProviderCard } from "./components/OidcProviderCard";
import { QuotasCard } from "./components/QuotasCard";
import { ServerPresetNotice } from "./components/ServerPresetNotice";
import { SignInCard } from "./components/SignInCard";
import { buildMemberColumns } from "./columns";
import { MEMBERS_TABS } from "./constants";
import { oidcLabelOf, sortMembers } from "./helpers";
import { useMemberSelection } from "./hooks/useMemberSelection";
import { useMemberSort } from "./hooks/useMemberSort";
import type { MemberListItem, MembersTab, RoleValue } from "./types";

export function MembersSection() {
  const { t } = useTranslation("settings");
  const page = SETTINGS_PAGE_BY_ID.members;
  const { isAdmin, currentUser } = useAuthContext();
  const usersQuery = useUsers({ enabled: isAdmin });
  const { selected, toggle, selectAll, clear } = useMemberSelection();
  const { sort, onSort } = useMemberSort({ field: "user", direction: "asc" });

  const [tab, setTab] = useState<MembersTab>("members");
  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editMember, setEditMember] = useState<MemberListItem | null>(null);
  const [presetMember, setPresetMember] = useState<MemberListItem | null>(null);

  const deleteUser = useDeleteUser();
  const bulkRole = useBulkUpdateRole();
  const bulkDelete = useBulkDeleteUsers();
  const approve = useApproveMember();
  const reject = useRejectMember();
  const settings = useSettings({ enabled: isAdmin });
  const oidcLabel = oidcLabelOf(settings.data?.connections.oidc.buttonLabel);
  const decisionPending = approve.isPending || reject.isPending;
  const { members: presetsNeedAttention, memberNeedsAttention } = usePresetAttention();

  const rows = useMemo(() => sortMembers(usersQuery.data ?? [], sort), [usersQuery.data, sort]);
  const members = useClientPagination(rows);
  const ids = useMemo(() => rows.map((row) => row.id), [rows]);
  const selectedIds = useMemo(() => ids.filter((id) => selected.has(id)), [ids, selected]);
  const allSelected = ids.length > 0 && ids.every((id) => selected.has(id));
  const someSelected = selectedIds.length > 0 && !allSelected;
  const bulkPending = bulkRole.isPending || bulkDelete.isPending;

  const toggleAll = useCallback(() => {
    if (allSelected) clear();
    else selectAll(ids);
  }, [allSelected, clear, selectAll, ids]);

  const handleDelete = useCallback(
    async (member: MemberListItem) => {
      const confirmed = await confirm({
        title: t("members.delete.title"),
        message: t("members.delete.message", { username: member.username }),
        variant: "danger",
        confirmText: t("members.delete.confirm"),
      });
      if (confirmed) deleteUser.mutate({ id: member.id });
    },
    [deleteUser, t]
  );

  const approveMember = approve.mutate;
  const rejectMember = reject.mutate;
  const handleApprove = useCallback((member: MemberListItem) => approveMember({ id: member.id }), [approveMember]);

  const handleReject = useCallback(
    async (member: MemberListItem) => {
      const confirmed = await confirm({
        title: t("members.pending.rejectTitle"),
        message: t("members.pending.rejectMessage", { username: member.username }),
        variant: "danger",
        confirmText: t("members.pending.rejectConfirm"),
      });
      if (confirmed) rejectMember({ id: member.id });
    },
    [rejectMember, t]
  );

  const handleBulkRole = useCallback(
    (role: RoleValue) => {
      if (selectedIds.length === 0) return;
      bulkRole.mutate({ ids: selectedIds, role }, { onSuccess: clear });
    },
    [bulkRole, clear, selectedIds]
  );

  const handleBulkDelete = useCallback(async () => {
    if (selectedIds.length === 0) return;
    const confirmed = await confirm({
      title: t("members.bulk.deleteTitle"),
      message: t("members.bulk.deleteMessage"),
      variant: "danger",
      confirmText: t("members.delete.confirm"),
    });
    if (confirmed) bulkDelete.mutate({ ids: selectedIds }, { onSuccess: clear });
  }, [bulkDelete, clear, selectedIds, t]);

  const columns = useMemo(
    () =>
      buildMemberColumns({
        t,
        currentUserId: currentUser?.id,
        selectedIds: selected,
        allSelected,
        someSelected,
        onToggle: toggle,
        onToggleAll: toggleAll,
        onEdit: setEditMember,
        onEditPreset: setPresetMember,
        onDelete: handleDelete,
        oidcLabel,
        onApprove: handleApprove,
        onReject: handleReject,
        decisionPending,
        presetNeedsAttention: memberNeedsAttention,
      }),
    [
      t,
      currentUser?.id,
      selected,
      allSelected,
      someSelected,
      toggle,
      toggleAll,
      handleDelete,
      oidcLabel,
      handleApprove,
      handleReject,
      decisionPending,
      memberNeedsAttention,
    ]
  );

  if (!isAdmin) {
    return (
      <div className={contentRoot()}>
        <SettingsPageHeader title={t(page.labelKey)} />
        <SettingsCard title={t("members.cardTitle")}>
          <div className={emptyPanel()}>
            <span className="text-fg/60 text-sm">{t("members.adminOnly")}</span>
          </div>
        </SettingsCard>
      </div>
    );
  }

  return (
    <div className={contentRoot()}>
      <SettingsPageHeader title={t(page.labelKey)} description={t(page.descriptionKey)} />
      <SegmentTabs
        items={MEMBERS_TABS.map((item) => ({
          value: item.value,
          label: t(item.labelKey),
          attention: item.value === "members" && presetsNeedAttention ? <AttentionDot /> : undefined,
        }))}
        value={tab}
        onValueChange={setTab}
        layoutId="members-tabs"
        ariaLabel={t(page.labelKey)}
      />
      <MembersTabPanel tab="members" active={tab} label={t("members.tabs.members")} onReveal={setTab}>
        <SettingsCard
          title={t("members.cardTitle")}
          description={t("members.cardDescription")}
          anchor="members"
          trailing={<MembersToolbar onCreate={() => setCreateOpen(true)} onImport={() => setImportOpen(true)} />}
        >
          <ServerPresetNotice />
          {selectedIds.length > 0 ? (
            <BulkEditBar
              count={selectedIds.length}
              isPending={bulkPending}
              onSetRole={handleBulkRole}
              onDelete={handleBulkDelete}
              onClear={clear}
            />
          ) : null}

          {usersQuery.isLoading ? (
            <div className={emptyPanel()}>
              <span className="text-fg/60 text-sm">{t("members.loading")}</span>
            </div>
          ) : usersQuery.error ? (
            <div className={emptyPanel()}>
              <span className="text-destructive-vivid text-sm">
                {t("members.loadError", { message: usersQuery.error.message })}
              </span>
            </div>
          ) : rows.length === 0 ? (
            <div className={emptyPanel()}>
              <span className="text-fg/60 text-sm">{t("members.empty")}</span>
            </div>
          ) : (
            <DataTable
              data={members.visible}
              columns={columns}
              getRowId={(member) => member.id}
              sortState={sort}
              onSort={onSort}
              minWidth="760px"
            />
          )}
          {members.paginated ? (
            <Pagination
              page={members.page}
              pageCount={members.pageCount}
              pageSize={members.pageSize}
              totalItems={members.totalItems}
              pageSizeOptions={members.pageSizeOptions}
              onPageChange={members.onPageChange}
              onPageSizeChange={members.onPageSizeChange}
            />
          ) : null}
        </SettingsCard>

        <ApprovalCard />
        <QuotasCard />
      </MembersTabPanel>
      <MembersTabPanel tab="privacy" active={tab} label={t("members.tabs.privacy")} onReveal={setTab}>
        <MembersPrivacyCard />
      </MembersTabPanel>
      <MembersTabPanel tab="auth" active={tab} label={t("members.tabs.auth")} onReveal={setTab}>
        <SignInCard />
        <OidcProviderCard />
      </MembersTabPanel>

      <CreateLocalUserDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ImportPlexUsersDialog open={importOpen} onOpenChange={setImportOpen} />
      <EditUserDialog
        member={editMember}
        oidcLabel={oidcLabel}
        open={editMember !== null}
        onOpenChange={(open) => {
          if (!open) setEditMember(null);
        }}
      />
      <MemberRequestPresetDialog member={presetMember} onClose={() => setPresetMember(null)} />
    </div>
  );
}
