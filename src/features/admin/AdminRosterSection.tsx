import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Link2, Plus, Trash2, UserCog } from 'lucide-react';
import type {
  CourseDTO,
  PaginatedResponse,
  ParentStudentLinkDTO,
  StudentProfileDTO,
  UserDTO,
  UserRole,
} from '@shared/types/domain';
import { api, getErrorMessage } from '../../lib/api';
import { CONTENT_CONFIG } from '../../config/content';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  FormField,
  Input,
  PasswordInput,
  Select,
  Textarea,
} from '../../components/ui/FormControls';
import { SearchInput } from '../../components/ui/SearchInput';
import { Table } from '../../components/ui/Table';
import { useToast } from '../../components/ui/Toast';

interface AdminRosterSectionProps {
  roleView: 'student' | 'parent' | 'teacher';
}

export const AdminRosterSection: React.FC<AdminRosterSectionProps> = ({ roleView }) => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [resetUser, setResetUser] = useState<UserDTO | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkParentId, setLinkParentId] = useState('');
  const [linkStudentId, setLinkStudentId] = useState('');
  const [linkRel, setLinkRel] = useState('Guardian');

  // Student Profile & Milestone editor
  const [editingProfile, setEditingProfile] = useState<StudentProfileDTO | null>(null);
  const [pRollNo, setPRollNo] = useState('');
  const [pLevel, setPLevel] = useState('Level 1');
  const [pCourseId, setPCourseId] = useState('');
  const [pTeacherId, setPTeacherId] = useState('');
  const [pModule, setPModule] = useState('');
  const [pCompleted, setPCompleted] = useState('0');
  const [pTotal, setPTotal] = useState('42');
  const [pFocus, setPFocus] = useState('');
  const [pPractice, setPPractice] = useState('');
  const [pTip, setPTip] = useState('');

  // Create user state
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPassword, setUPassword] = useState('');
  const [uPhone, setUPhone] = useState('');
  const [uTrack, setUTrack] = useState('');

  const { data: usersRes } = useQuery({
    queryKey: ['users', 'roster', roleView, search],
    queryFn: () => {
      const qs = new URLSearchParams({ role: roleView, limit: '100' });
      if (search.trim()) qs.set('search', search.trim());
      return api.get<PaginatedResponse<UserDTO>>(`/users?${qs.toString()}`);
    },
  });

  const { data: profilesRes } = useQuery({
    queryKey: ['student-profiles', 'roster'],
    queryFn: () =>
      api.get<PaginatedResponse<StudentProfileDTO>>('/student-profiles?limit=100'),
    enabled: roleView === 'student' || roleView === 'parent',
  });

  const { data: linksRes } = useQuery({
    queryKey: ['parent-links'],
    queryFn: () => api.get<PaginatedResponse<ParentStudentLinkDTO>>('/parent-links?limit=100'),
    enabled: roleView === 'parent',
  });

  const { data: teachersRes } = useQuery({
    queryKey: ['users', 'teachers-select'],
    queryFn: () => api.get<PaginatedResponse<UserDTO>>('/users?role=teacher&limit=100'),
    enabled: roleView === 'student',
  });

  const { data: coursesRes } = useQuery({
    queryKey: ['courses', 'roster'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=100&status=all'),
    enabled: roleView === 'student',
  });

  const users = usersRes?.data ?? [];
  const profilesMap = new Map((profilesRes?.data ?? []).map((p) => [p.userId, p]));
  const links = linksRes?.data ?? [];

  const createUserMutation = useMutation({
    mutationFn: () =>
      api.post<{ data: UserDTO }>('/users', {
        name: uName.trim(),
        email: uEmail.trim(),
        password: uPassword,
        role: roleView as UserRole,
        phone: uPhone.trim() || null,
        track: uTrack.trim() || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['student-profiles'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      showToast('Account created successfully.');
      setCreateOpen(false);
      setUName('');
      setUEmail('');
      setUPassword('');
      setUPhone('');
      setUTrack('');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/users/${id}`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      showToast('Account status updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const resetPwMutation = useMutation({
    mutationFn: () => {
      if (!resetUser) throw new Error('No user selected');
      return api.post(`/users/${resetUser.id}/reset-password`, { newPassword });
    },
    onSuccess: () => {
      showToast('Password updated and active sessions revoked.');
      setResetUser(null);
      setNewPassword('');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const saveProfileMutation = useMutation({
    mutationFn: () => {
      if (!editingProfile) throw new Error('No student selected');
      return api.patch(`/student-profiles/${editingProfile.userId}`, {
        rollNo: pRollNo.trim(),
        levelLabel: pLevel.trim(),
        courseId: pCourseId || null,
        teacherId: pTeacherId || null,
        currentModule: pModule.trim(),
        completedModules: Number(pCompleted) || 0,
        totalModules: Number(pTotal) || 42,
        focusTopics: pFocus.trim(),
        practiceTasks: pPractice.trim(),
        homeSupportTip: pTip.trim(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profiles'] });
      showToast('Student profile & weekly milestone updated.');
      setEditingProfile(null);
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const linkMutation = useMutation({
    mutationFn: () =>
      api.post('/parent-links', {
        parentId: linkParentId || users[0]?.id,
        studentId: linkStudentId || profilesRes?.data[0]?.userId,
        relationship: linkRel,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parent-links'] });
      showToast('Parent linked to student.');
      setLinkOpen(false);
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const unlinkMutation = useMutation({
    mutationFn: ({ parentId, studentId }: { parentId: string; studentId: string }) =>
      api.delete(`/parent-links?parentId=${parentId}&studentId=${studentId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parent-links'] });
      showToast('Parent link removed.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const openProfileEditor = (u: UserDTO) => {
    const existing = profilesMap.get(u.id);
    setEditingProfile(
      existing ?? {
        userId: u.id,
        studentName: u.name,
        studentEmail: u.email,
        rollNo: `${CONTENT_CONFIG.rollNoPrefix}-${CONTENT_CONFIG.rollNoYear}-001`,
        levelLabel: 'Level 1',
        courseId: null,
        teacherId: null,
        currentModule: 'Core Foundations',
        completedModules: 0,
        totalModules: 42,
        focusTopics: '',
        practiceTasks: '',
        homeSupportTip: '',
        updatedAt: '',
      }
    );
    setPRollNo(
      existing?.rollNo || `${CONTENT_CONFIG.rollNoPrefix}-${CONTENT_CONFIG.rollNoYear}-001`
    );
    setPLevel(existing?.levelLabel ?? 'Level 1');
    setPCourseId(existing?.courseId ?? '');
    setPTeacherId(existing?.teacherId ?? '');
    setPModule(existing?.currentModule ?? 'Core Foundations');
    setPCompleted(String(existing?.completedModules ?? 0));
    setPTotal(String(existing?.totalModules ?? 42));
    setPFocus(existing?.focusTopics ?? '');
    setPPractice(existing?.practiceTasks ?? '');
    setPTip(existing?.homeSupportTip ?? '');
  };

  const titleMap = {
    student: 'Students Roster',
    parent: CONTENT_CONFIG.parentAccountsLabel,
    teacher: 'Teachers & Faculty',
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {titleMap[roleView]}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {roleView === 'student'
              ? 'Manage learner accounts, roll numbers, assigned tutors, and weekly milestones.'
              : roleView === 'parent'
                ? 'Manage guardian accounts and link them to one or more student profiles.'
                : 'Manage academy educators, status, and login credentials.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search name or email..."
            className="w-full sm:w-64"
          />
          {roleView === 'parent' && (
            <Button variant="outline" size="sm" onClick={() => setLinkOpen(true)}>
              <Link2 className="w-4 h-4" />
              <span>Link Child</span>
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Add {roleView}</span>
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <Table
          data={users}
          rowKey={(u) => u.id}
          columns={[
            {
              key: 'user',
              header: 'ACCOUNT',
              render: (u) => {
                const prof = profilesMap.get(u.id);
                return (
                  <div className="flex items-center gap-3">
                    <Avatar initials={u.avatarInitials} size="sm" tone="navy" />
                    <div>
                      <p className="font-bold text-[var(--text-primary)]">{u.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">{u.email}</p>
                      {roleView === 'student' && prof?.rollNo && (
                        <p className="text-[11px] font-mono text-[var(--accent-secondary)]">
                          {prof.rollNo}
                        </p>
                      )}
                    </div>
                  </div>
                );
              },
            },
            {
              key: 'details',
              header: roleView === 'student' ? 'TUTOR & PROGRESS' : 'TRACK / PHONE',
              render: (u) => {
                if (roleView === 'student') {
                  const prof = profilesMap.get(u.id);
                  return (
                    <div className="text-xs">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {prof?.levelLabel ?? 'Level 1'} · {prof?.teacherName ?? 'Unassigned'}
                      </p>
                      <p className="text-[var(--text-muted)]">
                        {prof
                          ? `${prof.completedModules}/${prof.totalModules} ${CONTENT_CONFIG.moduleUnitLabel}`
                          : 'No profile'}
                      </p>
                    </div>
                  );
                }
                return (
                  <div className="text-xs">
                    <p className="font-semibold">{u.track ?? '—'}</p>
                    <p className="text-[var(--text-muted)]">{u.phone ?? '—'}</p>
                  </div>
                );
              },
            },
            {
              key: 'status',
              header: 'STATUS',
              render: (u) => (
                <Badge tone={u.isActive ? 'green' : 'red'}>
                  {u.isActive ? 'Active' : 'Inactive'}
                </Badge>
              ),
            },
            {
              key: 'actions',
              header: 'ACTIONS',
              render: (u) => (
                <div className="flex flex-wrap items-center gap-1.5">
                  {roleView === 'student' && (
                    <Button size="sm" variant="secondary" onClick={() => openProfileEditor(u)}>
                      <UserCog className="w-3.5 h-3.5" />
                      <span>Milestone / Roll No</span>
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      toggleActiveMutation.mutate({ id: u.id, isActive: !u.isActive })
                    }
                  >
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setResetUser(u)}>
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Password</span>
                  </Button>
                </div>
              ),
            },
          ]}
          emptyState={
            <EmptyState
              title={`No ${roleView} accounts found`}
              description="Create a new account or clear the search filter."
            />
          }
        />
      </Card>

      {roleView === 'parent' && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Parent–Student Links
            </h2>
            <Button size="sm" variant="primary" onClick={() => setLinkOpen(true)}>
              <Link2 className="w-3.5 h-3.5" />
              <span>Link Child</span>
            </Button>
          </div>
          <Table
            data={links}
            rowKey={(l) => l.id}
            columns={[
              {
                key: 'parent',
                header: 'PARENT',
                render: (l) => (
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">{l.parentName}</p>
                    <p className="text-xs text-[var(--text-muted)]">{l.parentEmail}</p>
                  </div>
                ),
              },
              {
                key: 'student',
                header: 'LINKED STUDENT',
                render: (l) => (
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">{l.studentName}</p>
                    <p className="text-xs font-mono text-[var(--accent-secondary)]">
                      {l.rollNo ?? l.studentEmail}
                    </p>
                  </div>
                ),
              },
              {
                key: 'rel',
                header: 'RELATIONSHIP',
                render: (l) => <Badge tone="amber">{l.relationship}</Badge>,
              },
              {
                key: 'actions',
                header: 'ACTION',
                render: (l) => (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-[var(--danger-text)]"
                    onClick={() =>
                      unlinkMutation.mutate({ parentId: l.parentId, studentId: l.studentId })
                    }
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                ),
              },
            ]}
            emptyState={
              <EmptyState
                title="No parent-student links yet"
                description="Link a guardian account to their student to enable Parent Portal monitoring."
              />
            }
          />
        </Card>
      )}

      {/* Create User Modal */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={`Create ${roleView.toUpperCase()} Account`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createUserMutation.mutate();
          }}
          className="space-y-4"
        >
          <FormField label="Full Name" htmlFor="nu-name" required>
            <Input
              id="nu-name"
              value={uName}
              onChange={(e) => setUName(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Email" htmlFor="nu-email" required>
            <Input
              id="nu-email"
              type="email"
              value={uEmail}
              onChange={(e) => setUEmail(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Temporary Password" htmlFor="nu-pw" required>
            <PasswordInput
              id="nu-pw"
              value={uPassword}
              onChange={(e) => setUPassword(e.target.value)}
              required
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Phone" htmlFor="nu-phone">
              <Input
                id="nu-phone"
                value={uPhone}
                onChange={(e) => setUPhone(e.target.value)}
              />
            </FormField>
            <FormField label="Track / Note" htmlFor="nu-track">
              <Input
                id="nu-track"
                value={uTrack}
                onChange={(e) => setUTrack(e.target.value)}
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="navy" loading={createUserMutation.isPending}>
              Create Account
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog
        open={Boolean(resetUser)}
        onClose={() => setResetUser(null)}
        title={`Reset Password: ${resetUser?.name ?? ''}`}
      >
        <div className="space-y-4">
          <FormField label="New Password (min 8 characters)" htmlFor="adm-reset-pw" required>
            <PasswordInput
              id="adm-reset-pw"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setResetUser(null)}>
              Cancel
            </Button>
            <Button
              variant="coral"
              disabled={newPassword.length < 8}
              loading={resetPwMutation.isPending}
              onClick={() => resetPwMutation.mutate()}
            >
              Reset Password
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Student Profile & Milestone Editor */}
      <Dialog
        open={Boolean(editingProfile)}
        onClose={() => setEditingProfile(null)}
        title={`Student Profile: ${editingProfile?.studentName ?? ''}`}
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Roll Number" htmlFor="sp-roll" required>
              <Input
                id="sp-roll"
                value={pRollNo}
                onChange={(e) => setPRollNo(e.target.value)}
              />
            </FormField>
            <FormField label="Current Level Label" htmlFor="sp-lvl">
              <Input id="sp-lvl" value={pLevel} onChange={(e) => setPLevel(e.target.value)} />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Primary Course" htmlFor="sp-course">
              <Select
                id="sp-course"
                value={pCourseId}
                onChange={(e) => setPCourseId(e.target.value)}
              >
                <option value="">None</option>
                {(coursesRes?.data ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Assigned Teacher / Tutor" htmlFor="sp-teacher">
              <Select
                id="sp-teacher"
                value={pTeacherId}
                onChange={(e) => setPTeacherId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {(teachersRes?.data ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label={CONTENT_CONFIG.currentModuleLabel} htmlFor="sp-mod">
              <Input
                id="sp-mod"
                value={pModule}
                onChange={(e) => setPModule(e.target.value)}
              />
            </FormField>
            <FormField label="Completed" htmlFor="sp-comp">
              <Input
                id="sp-comp"
                type="number"
                value={pCompleted}
                onChange={(e) => setPCompleted(e.target.value)}
              />
            </FormField>
            <FormField label="Total Modules" htmlFor="sp-tot">
              <Input
                id="sp-tot"
                type="number"
                value={pTotal}
                onChange={(e) => setPTotal(e.target.value)}
              />
            </FormField>
          </div>
          <FormField label={CONTENT_CONFIG.focusTopicsLabel} htmlFor="sp-focus">
            <Textarea
              id="sp-focus"
              rows={2}
              value={pFocus}
              onChange={(e) => setPFocus(e.target.value)}
            />
          </FormField>
          <FormField label={CONTENT_CONFIG.practiceTasksLabel} htmlFor="sp-practice">
            <Textarea
              id="sp-practice"
              rows={2}
              value={pPractice}
              onChange={(e) => setPPractice(e.target.value)}
            />
          </FormField>
          <FormField label={CONTENT_CONFIG.homeSupportTipLabel} htmlFor="sp-tip">
            <Textarea
              id="sp-tip"
              rows={2}
              value={pTip}
              onChange={(e) => setPTip(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditingProfile(null)}>
              Cancel
            </Button>
            <Button
              variant="navy"
              loading={saveProfileMutation.isPending}
              onClick={() => saveProfileMutation.mutate()}
            >
              Save Student Profile
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Link Parent to Student Dialog */}
      <Dialog
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        title="Link Parent to Student"
      >
        <div className="space-y-4">
          <FormField label="Parent Account" htmlFor="lk-parent">
            <Select
              id="lk-parent"
              value={linkParentId || users[0]?.id || ''}
              onChange={(e) => setLinkParentId(e.target.value)}
            >
              {users.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.email})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Student" htmlFor="lk-student">
            <Select
              id="lk-student"
              value={linkStudentId || profilesRes?.data[0]?.userId || ''}
              onChange={(e) => setLinkStudentId(e.target.value)}
            >
              {(profilesRes?.data ?? []).map((s) => (
                <option key={s.userId} value={s.userId}>
                  {s.studentName} ({s.rollNo})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Relationship" htmlFor="lk-rel">
            <Input id="lk-rel" value={linkRel} onChange={(e) => setLinkRel(e.target.value)} />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setLinkOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="navy"
              loading={linkMutation.isPending}
              onClick={() => linkMutation.mutate()}
            >
              Save Link
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
