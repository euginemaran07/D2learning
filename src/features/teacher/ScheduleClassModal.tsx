import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus } from 'lucide-react';
import type {
  BatchDTO,
  CourseDTO,
  PaginatedResponse,
  StudentProfileDTO,
} from '@shared/types/domain';
import { api, getErrorMessage } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { useToast } from '../../components/ui/Toast';

interface ScheduleClassModalProps {
  open: boolean;
  onClose: () => void;
}

export const ScheduleClassModal: React.FC<ScheduleClassModalProps> = ({ open, onClose }) => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [courseId, setCourseId] = useState('');
  const [batchId, setBatchId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [title, setTitle] = useState('');
  const [sessionDate, setSessionDate] = useState(() => {
    const d = new Date(Date.now() + 20 * 60_000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  });
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [meetingUrl, setMeetingUrl] = useState('https://meet.d2learning.in/live-session');
  const [notes, setNotes] = useState('');

  const { data: coursesRes } = useQuery({
    queryKey: ['courses', 'schedule-modal'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=50'),
    enabled: open,
  });

  const { data: batchesRes } = useQuery({
    queryKey: ['batches', 'schedule-modal'],
    queryFn: () => api.get<PaginatedResponse<BatchDTO>>('/batches?limit=50'),
    enabled: open,
  });

  const { data: studentsRes } = useQuery({
    queryKey: ['student-profiles', 'schedule-modal'],
    queryFn: () =>
      api.get<PaginatedResponse<StudentProfileDTO>>('/student-profiles?limit=100'),
    enabled: open,
  });

  const courses = coursesRes?.data ?? [];
  const batches = batchesRes?.data ?? [];
  const students = studentsRes?.data ?? [];

  const createMutation = useMutation({
    mutationFn: () => {
      const targetCourseId = courseId || courses[0]?.id;
      if (!targetCourseId) throw new Error('Please choose a course');
      if (!title.trim()) throw new Error('Class title is required');
      const isoDate = new Date(sessionDate).toISOString();
      return api.post('/sessions', {
        courseId: targetCourseId,
        batchId: batchId || null,
        studentId: studentId || null,
        title: title.trim(),
        sessionDate: isoDate,
        durationMinutes: Number(durationMinutes) || 60,
        meetingUrl: meetingUrl.trim() || null,
        notes: notes.trim() || null,
        status: 'scheduled',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher'] });
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['student'] });
      queryClient.invalidateQueries({ queryKey: ['parent'] });
      showToast('Live class session scheduled.');
      setTitle('');
      setNotes('');
      onClose();
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Schedule Live Class Session"
      subtitle="Assign a class to a cohort batch or an individual 1-on-1 learner."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="navy"
            loading={createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Schedule Class</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Course" htmlFor="sched-course" required>
            <Select
              id="sched-course"
              value={courseId || courses[0]?.id || ''}
              onChange={(e) => setCourseId(e.target.value)}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Cohort Batch (Optional)" htmlFor="sched-batch">
            <Select
              id="sched-batch"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
            >
              <option value="">1-on-1 / All Batches</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField label="Specific Student (1-on-1 Session, Optional)" htmlFor="sched-student">
          <Select
            id="sched-student"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          >
            <option value="">Entire Course / Batch Roster</option>
            {students.map((s) => (
              <option key={s.userId} value={s.userId}>
                {s.studentName} ({s.rollNo})
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Class Topic / Title" htmlFor="sched-title" required>
          <Input
            id="sched-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., React State Patterns & Live Review"
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Start Date & Time" htmlFor="sched-date" required>
            <Input
              id="sched-date"
              type="datetime-local"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
            />
          </FormField>

          <FormField label="Duration (minutes)" htmlFor="sched-dur" required>
            <Input
              id="sched-dur"
              type="number"
              min={15}
              max={480}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
            />
          </FormField>
        </div>

        <FormField label="Live Classroom / Meeting URL" htmlFor="sched-url">
          <Input
            id="sched-url"
            value={meetingUrl}
            onChange={(e) => setMeetingUrl(e.target.value)}
            placeholder="https://meet.d2learning.in/..."
          />
        </FormField>

        <FormField label="Preparation Notes" htmlFor="sched-notes">
          <Textarea
            id="sched-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Topics or materials learners should review beforehand."
          />
        </FormField>
      </div>
    </Dialog>
  );
};
