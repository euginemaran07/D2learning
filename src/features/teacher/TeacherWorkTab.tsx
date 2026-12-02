import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, FileCheck, Plus, Trash2 } from 'lucide-react';
import type {
  AssignmentDTO,
  CounselingRequestDTO,
  CounselingStatus,
  CourseDTO,
  PaginatedResponse,
  SubmissionDTO,
} from '@shared/types/domain';
import { useAuth } from '../../app/AuthContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { useToast } from '../../components/ui/Toast';
import { api, getErrorMessage } from '../../lib/api';
import { formatDateShort } from '../../lib/format';
import { statusTone } from '../portal/statusTone';

export const TeacherAssignmentsTab: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: coursesData } = useQuery({
    queryKey: ['teacher-courses', user?.id],
    queryFn: () =>
      api.get<PaginatedResponse<CourseDTO>>(
        user?.role === 'admin'
          ? '/courses?limit=100&status=all'
          : `/courses?limit=100&status=all&instructorId=${user?.id ?? ''}`
      ),
    enabled: Boolean(user),
  });

  const { data: assignmentsData } = useQuery({
    queryKey: ['teacher-assignments'],
    queryFn: () => api.get<PaginatedResponse<AssignmentDTO>>('/assignments?limit=50'),
  });

  const { data: submissionsData } = useQuery({
    queryKey: ['teacher-submissions'],
    queryFn: () => api.get<PaginatedResponse<SubmissionDTO>>('/submissions?limit=50'),
  });

  const courses = coursesData?.data ?? [];
  const assignments = assignmentsData?.data ?? [];
  const submissions = submissionsData?.data ?? [];

  // Create assignment modal
  const [createOpen, setCreateOpen] = useState(false);
  const [aCourseId, setACourseId] = useState('');
  const [aTitle, setATitle] = useState('');
  const [aDesc, setADesc] = useState('');
  const [aDue, setADue] = useState('2026-06-30');
  const [aMax, setAMax] = useState('100');

  const createAssignment = useMutation({
    mutationFn: () =>
      api.post('/assignments', {
        courseId: aCourseId || courses[0]?.id,
        title: aTitle,
        description: aDesc,
        dueDate: aDue,
        maxPoints: Number(aMax) || 100,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-assignments'] });
      setCreateOpen(false);
      setATitle('');
      setADesc('');
      showToast('Assignment published.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteAssignment = useMutation({
    mutationFn: (id: string) => api.delete(`/assignments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-assignments'] });
      showToast('Assignment deleted.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Grade submission dialog
  const [gradingSub, setGradingSub] = useState<SubmissionDTO | null>(null);
  const [score, setScore] = useState('85');
  const [feedback, setFeedback] = useState('');

  const gradeSubmission = useMutation({
    mutationFn: () => {
      if (!gradingSub) throw new Error('No submission selected');
      return api.patch(`/submissions/${gradingSub.id}/grade`, {
        score: Number(score),
        feedback,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-submissions'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-stats'] });
      setGradingSub(null);
      showToast('Grade & feedback saved.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const subColumns: ColumnDef<SubmissionDTO>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (s) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{s.studentName ?? 'Student'}</p>
          <p className="text-xs text-slate-500 dark:text-emerald-200/70">
            {s.assignmentTitle ?? 'Assignment'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <Badge tone={statusTone(s.status)}>{s.status}</Badge>,
    },
    {
      key: 'score',
      header: 'Score',
      render: (s) => (
        <span className="text-xs font-extrabold tabular-nums">
          {s.score !== null ? s.score : 'Pending'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Grade',
      render: (s) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setGradingSub(s);
            setScore(String(s.score ?? 85));
            setFeedback(s.feedback ?? '');
          }}
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>{s.status === 'graded' ? 'Edit Grade' : 'Grade'}</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          <span>Course Assignments ({assignments.length})</span>
        </h3>
        <Button
          size="sm"
          variant="accent"
          disabled={courses.length === 0}
          onClick={() => {
            setACourseId(courses[0]?.id ?? '');
            setCreateOpen(true);
          }}
        >
          <Plus className="w-4 h-4" />
          <span>New Assignment</span>
        </Button>
      </div>

      {assignments.length === 0 ? (
        <EmptyState title="No assignments yet" description="Create an assignment for your learners." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map((a) => (
            <div
              key={a.id}
              className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-5 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-slate-950 dark:text-white text-sm">{a.title}</h4>
                  <Badge tone="teal">{a.maxPoints} pts</Badge>
                </div>
                <p className="text-xs text-slate-600 dark:text-emerald-200/80">{a.description}</p>
                <p className="text-[11px] text-slate-400">
                  {a.courseTitle} · Due {formatDateShort(a.dueDate)}
                </p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => deleteAssignment.mutate(a.id)}>
                <Trash2 className="w-4 h-4 text-red-600" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
          Student Submissions ({submissions.length})
        </h3>
        <Table
          data={submissions}
          columns={subColumns}
          rowKey={(s) => s.id}
          emptyState={<EmptyState title="No submissions yet" description="Learner submissions appear here." />}
        />
      </div>

      {/* New Assignment Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Assignment"
      >
        <div className="space-y-4">
          <FormField label="Course" htmlFor="na-course">
            <Select id="na-course" value={aCourseId} onChange={(e) => setACourseId(e.target.value)}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Assignment Title" htmlFor="na-title" required>
            <Input id="na-title" value={aTitle} onChange={(e) => setATitle(e.target.value)} />
          </FormField>
          <FormField label="Instructions" htmlFor="na-desc" required>
            <Textarea id="na-desc" rows={3} value={aDesc} onChange={(e) => setADesc(e.target.value)} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Due Date" htmlFor="na-due">
              <Input id="na-due" type="date" value={aDue} onChange={(e) => setADue(e.target.value)} />
            </FormField>
            <FormField label="Max Points" htmlFor="na-pts">
              <Input id="na-pts" type="number" value={aMax} onChange={(e) => setAMax(e.target.value)} />
            </FormField>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              loading={createAssignment.isPending}
              disabled={aTitle.trim().length < 2 || aDesc.trim().length < 5}
              onClick={() => createAssignment.mutate()}
            >
              Publish
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Grade Submission Dialog */}
      <Dialog
        open={Boolean(gradingSub)}
        onClose={() => setGradingSub(null)}
        title={`Grade: ${gradingSub?.studentName ?? 'Student'}`}
        subtitle={gradingSub?.assignmentTitle}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 dark:bg-emerald-950/60 p-4 text-sm text-slate-700 dark:text-emerald-100 whitespace-pre-wrap">
            {gradingSub?.contentText}
          </div>
          {gradingSub?.fileId && (
            <a
              href={`/api/v1/files/${gradingSub.fileId}`}
              className="inline-flex text-xs font-bold text-orange-600 underline"
            >
              Download attached submission ({gradingSub.fileName ?? 'attachment'})
            </a>
          )}
          <FormField label="Score" htmlFor="gs-score" required>
            <Input
              id="gs-score"
              type="number"
              value={score}
              onChange={(e) => setScore(e.target.value)}
            />
          </FormField>
          <FormField label="Mentor Feedback" htmlFor="gs-fb" required>
            <Textarea
              id="gs-fb"
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Strengths and concrete next steps..."
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setGradingSub(null)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              loading={gradeSubmission.isPending}
              disabled={feedback.trim().length < 2}
              onClick={() => gradeSubmission.mutate()}
            >
              Submit Grade
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export const TeacherCounselingTab: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data } = useQuery({
    queryKey: ['teacher-counseling'],
    queryFn: () => api.get<PaginatedResponse<CounselingRequestDTO>>('/counseling?limit=50'),
  });

  const [editing, setEditing] = useState<CounselingRequestDTO | null>(null);
  const [status, setStatus] = useState<CounselingStatus>('scheduled');
  const [slot, setSlot] = useState('');
  const [notes, setNotes] = useState('');

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!editing) throw new Error('No request selected');
      return api.patch(`/counseling/${editing.id}`, {
        status,
        preferredSlot: slot,
        notes: notes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-counseling'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-stats'] });
      setEditing(null);
      showToast('Counseling session updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const cols: ColumnDef<CounselingRequestDTO>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (c) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{c.fullName}</p>
          <p className="text-xs text-slate-500">{c.phone}</p>
        </div>
      ),
    },
    {
      key: 'track',
      header: 'Track & Slot',
      render: (c) => (
        <div>
          <p className="text-xs font-bold">{c.track}</p>
          <p className="text-[11px] text-slate-500">{c.preferredSlot}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <Badge tone={statusTone(c.status)}>{c.status}</Badge>,
    },
    {
      key: 'action',
      header: 'Manage',
      render: (c) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setEditing(c);
            setStatus(c.status);
            setSlot(c.preferredSlot);
            setNotes(c.notes ?? '');
          }}
        >
          Manage
        </Button>
      ),
    },
  ];

  return (
    <>
      <Table
        data={data?.data ?? []}
        columns={cols}
        rowKey={(c) => c.id}
        emptyState={
          <EmptyState
            title="No counseling requests assigned"
            description="Admins assign mentoring calls to faculty from the inbox."
          />
        }
      />

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Mentoring Call: ${editing?.fullName ?? ''}`}
      >
        <div className="space-y-4">
          <FormField label="Status" htmlFor="tc-st">
            <Select
              id="tc-st"
              value={status}
              onChange={(e) => setStatus(e.target.value as CounselingStatus)}
            >
              <option value="scheduled">scheduled (Accept)</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </Select>
          </FormField>
          <FormField label="Slot / Reschedule" htmlFor="tc-slot">
            <Input id="tc-slot" value={slot} onChange={(e) => setSlot(e.target.value)} />
          </FormField>
          <FormField label="Session Notes" htmlFor="tc-notes">
            <Textarea
              id="tc-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button loading={updateMutation.isPending} onClick={() => updateMutation.mutate()}>
              Save Session
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
};
