import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Download,
  KeyRound,
  Plus,
  Search,
  Shield,
  UserCog,
} from 'lucide-react';
import { adminCreateUserSchema } from '@shared/schemas';
import type {
  AuditLogDTO,
  PaginatedResponse,
  UserDTO,
  UserRole,
} from '@shared/types/domain';
import { z } from 'zod';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { Tabs } from '../../components/ui/Tabs';
import { useToast } from '../../components/ui/Toast';
import { api, getErrorMessage } from '../../lib/api';
import { formatDateTime } from '../../lib/format';

type CreateUserForm = z.infer<typeof adminCreateUserSchema>;

export const AdminUsersTab: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [subTab, setSubTab] = useState<'users' | 'audit'>('users');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDTO | null>(null);
  const [resetTarget, setResetTarget] = useState<UserDTO | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('student');
  const [editActive, setEditActive] = useState(true);
  const [editTrack, setEditTrack] = useState('');

  const { data: usersData, isLoading } = useQuery({
    queryKey: ['admin-users', page, search, roleFilter],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) qs.set('search', search.trim());
      if (roleFilter) qs.set('role', roleFilter);
      return api.get<PaginatedResponse<UserDTO>>(`/users?${qs.toString()}`);
    },
    enabled: subTab === 'users',
  });

  const { data: auditData } = useQuery({
    queryKey: ['admin-audit-logs', page],
    queryFn: () =>
      api.get<PaginatedResponse<AuditLogDTO>>(`/admin/audit-logs?page=${page}&limit=15`),
    enabled: subTab === 'audit',
  });

  const createForm = useForm<CreateUserForm>({
    resolver: zodResolver(adminCreateUserSchema),
    defaultValues: { role: 'student' },
  });

  const createUser = useMutation({
    mutationFn: (values: CreateUserForm) => api.post('/users', values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      createForm.reset({ role: 'student' });
      setCreateOpen(false);
      showToast('User account created.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const updateUser = useMutation({
    mutationFn: (payload: {
      id: string;
      name: string;
      role: UserRole;
      isActive: boolean;
      track: string | null;
    }) =>
      api.patch(`/users/${payload.id}`, {
        name: payload.name,
        role: payload.role,
        isActive: payload.isActive,
        track: payload.track,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setEditingUser(null);
      showToast('User updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const resetPassword = useMutation({
    mutationFn: (payload: { id: string; newPassword: string }) =>
      api.post(`/users/${payload.id}/reset-password`, {
        newPassword: payload.newPassword,
      }),
    onSuccess: () => {
      setResetTarget(null);
      setNewPassword('');
      showToast('Password reset successfully.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const openEdit = (u: UserDTO) => {
    setEditingUser(u);
    setEditName(u.name);
    setEditRole(u.role);
    setEditActive(u.isActive);
    setEditTrack(u.track ?? '');
  };

  const userColumns: ColumnDef<UserDTO>[] = [
    {
      key: 'name',
      header: 'User',
      sortable: true,
      sortValue: (u) => u.name.toLowerCase(),
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar initials={u.avatarInitials} size="sm" />
          <div className="min-w-0">
            <p className="font-bold text-slate-900 dark:text-white truncate">{u.name}</p>
            <p className="text-xs text-slate-500 dark:text-emerald-200/70 truncate">
              {u.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      sortValue: (u) => u.role,
      render: (u) => (
        <Badge
          tone={
            u.role === 'admin' ? 'orange' : u.role === 'teacher' ? 'teal' : 'emerald'
          }
        >
          {u.role}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <Badge tone={u.isActive ? 'emerald' : 'red'}>
          {u.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'track',
      header: 'Track',
      render: (u) => (
        <span className="text-xs text-slate-600 dark:text-emerald-200/80">
          {u.track ?? '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openEdit(u)}>
            <UserCog className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setResetTarget(u)}>
            <KeyRound className="w-3.5 h-3.5" />
            <span>Reset PW</span>
          </Button>
        </div>
      ),
    },
  ];

  const auditColumns: ColumnDef<AuditLogDTO>[] = [
    {
      key: 'action',
      header: 'Action',
      render: (a) => <Badge tone="slate">{a.action}</Badge>,
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (a) => (
        <span className="text-xs font-semibold text-slate-800 dark:text-emerald-100">
          {a.actorEmail ?? 'System'}
        </span>
      ),
    },
    {
      key: 'entity',
      header: 'Target',
      render: (a) => (
        <span className="text-xs text-slate-600 dark:text-emerald-200/75">
          {a.entityType} {a.entityId ? `#${a.entityId.slice(0, 8)}` : ''}
        </span>
      ),
    },
    {
      key: 'time',
      header: 'Timestamp',
      render: (a) => (
        <span className="text-xs text-slate-500 dark:text-emerald-200/60">
          {formatDateTime(a.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { id: 'users', label: 'User Directory', count: usersData?.meta.total },
            { id: 'audit', label: 'Security Audit Trail' },
          ]}
          value={subTab}
          onChange={(t) => {
            setSubTab(t);
            setPage(1);
          }}
        />
        <div className="flex items-center gap-2">
          <a
            href="/api/v1/users/export"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-emerald-800 bg-white dark:bg-emerald-950/50 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-emerald-100 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>
          <Button size="sm" variant="accent" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Add User</span>
          </Button>
        </div>
      </div>

      {subTab === 'users' ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name or email..."
                className="pl-10"
                aria-label="Search users"
              />
            </div>
            <Select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="w-40"
              aria-label="Filter users by role"
            >
              <option value="">All Roles</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="admin">Admins</option>
            </Select>
          </div>

          {isLoading ? (
            <div className="h-48 rounded-2xl bg-white dark:bg-[#071e15] animate-pulse" />
          ) : (
            <Table
              data={usersData?.data ?? []}
              columns={userColumns}
              rowKey={(u) => u.id}
              page={page}
              totalPages={usersData?.meta.totalPages ?? 1}
              total={usersData?.meta.total}
              onPageChange={setPage}
              emptyState={
                <EmptyState
                  title="No matching users"
                  description="Try clearing your role filter or search keyword."
                />
              }
            />
          )}
        </>
      ) : (
        <Table
          data={auditData?.data ?? []}
          columns={auditColumns}
          rowKey={(a) => a.id}
          page={page}
          totalPages={auditData?.meta.totalPages ?? 1}
          total={auditData?.meta.total}
          onPageChange={setPage}
          emptyState={
            <EmptyState
              title="No audit events"
              description="Authentication and administrative changes will log here."
              icon={<Shield className="w-6 h-6" />}
            />
          }
        />
      )}

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create User Account"
        subtitle="Admin provisioning"
      >
        <form
          onSubmit={createForm.handleSubmit((v) => createUser.mutate(v))}
          className="space-y-4"
        >
          <FormField
            label="Full Name"
            htmlFor="cu-name"
            required
            error={createForm.formState.errors.name?.message}
          >
            <Input id="cu-name" {...createForm.register('name')} />
          </FormField>
          <FormField
            label="Email"
            htmlFor="cu-email"
            required
            error={createForm.formState.errors.email?.message}
          >
            <Input id="cu-email" type="email" {...createForm.register('email')} />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Temporary Password"
              htmlFor="cu-pw"
              required
              error={createForm.formState.errors.password?.message}
            >
              <Input id="cu-pw" type="password" {...createForm.register('password')} />
            </FormField>
            <FormField
              label="Role"
              htmlFor="cu-role"
              required
              error={createForm.formState.errors.role?.message}
            >
              <Select id="cu-role" {...createForm.register('role')}>
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Track / Specialization" htmlFor="cu-track">
            <Input id="cu-track" {...createForm.register('track')} />
          </FormField>
          <FormField label="Bio" htmlFor="cu-bio">
            <Textarea id="cu-bio" rows={2} {...createForm.register('bio')} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createUser.isPending}>
              Create Account
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title={`Edit ${editingUser?.name ?? 'User'}`}
        subtitle={editingUser?.email}
      >
        <div className="space-y-4">
          <FormField label="Full Name" htmlFor="eu-name">
            <Input
              id="eu-name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Role" htmlFor="eu-role">
              <Select
                id="eu-role"
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as UserRole)}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </Select>
            </FormField>
            <FormField label="Account Status" htmlFor="eu-active">
              <Select
                id="eu-active"
                value={editActive ? 'active' : 'inactive'}
                onChange={(e) => setEditActive(e.target.value === 'active')}
              >
                <option value="active">Active</option>
                <option value="inactive">Deactivated</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Track" htmlFor="eu-track">
            <Input
              id="eu-track"
              value={editTrack}
              onChange={(e) => setEditTrack(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button
              loading={updateUser.isPending}
              onClick={() => {
                if (!editingUser) return;
                updateUser.mutate({
                  id: editingUser.id,
                  name: editName,
                  role: editRole,
                  isActive: editActive,
                  track: editTrack || null,
                });
              }}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={`Reset Password: ${resetTarget?.name ?? ''}`}
        subtitle="Revokes active refresh sessions"
      >
        <div className="space-y-4">
          <FormField label="New Password (min 8 characters)" htmlFor="rp-pw">
            <Input
              id="rp-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setResetTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              disabled={newPassword.length < 8}
              loading={resetPassword.isPending}
              onClick={() => {
                if (!resetTarget) return;
                resetPassword.mutate({ id: resetTarget.id, newPassword });
              }}
            >
              Reset Password
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
