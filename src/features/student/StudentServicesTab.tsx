import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, Download, FileText, Sparkles } from 'lucide-react';
import type {
  CounselingRequestDTO,
  PaginatedResponse,
  ResourceDTO,
  ResourceRequestDTO,
  SiteSettingsDTO,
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
import { statusTone } from '../portal/statusTone';

export const StudentCounselingTab: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: settingsData } = useQuery({
    queryKey: ['site-settings'],
    queryFn: () => api.get<{ data: SiteSettingsDTO }>('/settings'),
  });

  const { data: counselingData } = useQuery({
    queryKey: ['student-counseling'],
    queryFn: () => api.get<PaginatedResponse<CounselingRequestDTO>>('/counseling?limit=50'),
  });

  const slots = useMemo(
    () =>
      settingsData?.data.counselingSlots ?? [
        'Weekday Morning (10 AM - 12 PM)',
        'Weekday Evening (6 PM - 8 PM)',
        'Saturday Slot (11 AM - 2 PM)',
      ],
    [settingsData]
  );

  const [track, setTrack] = useState(user?.track || 'Full-Stack Web Engineering');
  const [topic, setTopic] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(slots[0] ?? '');
  const [phone, setPhone] = useState(user?.phone || '+91 9876543210');

  useEffect(() => {
    if (!preferredSlot && slots[0]) {
      setPreferredSlot(slots[0]);
    }
  }, [slots, preferredSlot]);

  const bookMutation = useMutation({
    mutationFn: () =>
      api.post('/counseling', {
        fullName: user?.name ?? 'Student',
        phone,
        email: user?.email ?? null,
        track,
        topic: topic || null,
        preferredSlot,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-counseling'] });
      queryClient.invalidateQueries({ queryKey: ['student-stats'] });
      setTopic('');
      showToast('Counseling call booked!');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const [rescheduleTarget, setRescheduleTarget] = useState<CounselingRequestDTO | null>(null);
  const [newSlot, setNewSlot] = useState(slots[0] ?? '');

  const updateMutation = useMutation({
    mutationFn: (payload: { id: string; preferredSlot?: string; status?: 'cancelled' }) =>
      api.patch(`/counseling/${payload.id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-counseling'] });
      setRescheduleTarget(null);
      showToast('Counseling request updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const cols: ColumnDef<CounselingRequestDTO>[] = [
    {
      key: 'track',
      header: 'Track & Topic',
      render: (c) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{c.track}</p>
          <p className="text-xs text-slate-500">{c.topic ?? c.preferredSlot}</p>
        </div>
      ),
    },
    {
      key: 'slot',
      header: 'Slot',
      render: (c) => <span className="text-xs font-semibold">{c.preferredSlot}</span>,
    },
    {
      key: 'counselor',
      header: 'Counselor',
      render: (c) => <span className="text-xs">{c.counselorName ?? 'Assigning...'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <Badge tone={statusTone(c.status)}>{c.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) =>
        c.status !== 'completed' && c.status !== 'cancelled' ? (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setRescheduleTarget(c);
                setNewSlot(c.preferredSlot);
              }}
            >
              Reschedule
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => updateMutation.mutate({ id: c.id, status: 'cancelled' })}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-4">
        <h3 className="text-base font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-orange-600" />
          <span>Book Academic Counseling</span>
        </h3>
        <FormField label="Track / Interest" htmlFor="sc-track" required>
          <Input id="sc-track" value={track} onChange={(e) => setTrack(e.target.value)} />
        </FormField>
        <FormField label="Preferred Admin-Approved Slot" htmlFor="sc-slot" required>
          <Select
            id="sc-slot"
            value={preferredSlot}
            onChange={(e) => setPreferredSlot(e.target.value)}
          >
            {slots.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Phone Number" htmlFor="sc-phone" required>
          <Input id="sc-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </FormField>
        <FormField label="Discussion Topic" htmlFor="sc-topic">
          <Textarea
            id="sc-topic"
            rows={2}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Portfolio review, course fit, or schedule help..."
          />
        </FormField>
        <Button
          variant="accent"
          loading={bookMutation.isPending}
          disabled={phone.trim().length < 7}
          onClick={() => bookMutation.mutate()}
        >
          Book Slot
        </Button>
      </div>

      <div className="lg:col-span-3">
        <Table
          data={counselingData?.data ?? []}
          columns={cols}
          rowKey={(c) => c.id}
          emptyState={
            <EmptyState
              title="No counseling calls booked"
              description="Book a 1-on-1 slot on the left to plan your roadmap."
            />
          }
        />
      </div>

      <Dialog
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Counseling Slot"
      >
        <div className="space-y-4">
          <FormField label="Select New Slot" htmlFor="rsc-slot">
            <Select id="rsc-slot" value={newSlot} onChange={(e) => setNewSlot(e.target.value)}>
              {slots.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRescheduleTarget(null)}>
              Cancel
            </Button>
            <Button
              loading={updateMutation.isPending}
              onClick={() => {
                if (!rescheduleTarget) return;
                updateMutation.mutate({ id: rescheduleTarget.id, preferredSlot: newSlot });
              }}
            >
              Confirm New Slot
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export const StudentResourcesTab: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: resourcesData } = useQuery({
    queryKey: ['student-library-resources'],
    queryFn: () => api.get<PaginatedResponse<ResourceDTO>>('/resources?limit=50'),
  });

  const { data: requestsData } = useQuery({
    queryKey: ['student-resource-requests'],
    queryFn: () =>
      api.get<PaginatedResponse<ResourceRequestDTO>>('/resource-requests?limit=20'),
  });

  const [topic, setTopic] = useState('');
  const [preferredFormat, setPreferredFormat] = useState('PDF Guide');
  const [notes, setNotes] = useState('');

  const createRequest = useMutation({
    mutationFn: () =>
      api.post('/resource-requests', {
        topic,
        preferredFormat,
        notes: notes || null,
        requesterName: user?.name ?? null,
        requesterEmail: user?.email ?? null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-resource-requests'] });
      setTopic('');
      setNotes('');
      showToast('Resource request sent to faculty!');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h3 className="text-base font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          <span>Available Study Guides & Labs</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(resourcesData?.data ?? []).map((res) => (
            <div
              key={res.id}
              className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={res.visibility === 'enrolled' ? 'amber' : 'emerald'}>
                    {res.visibility}
                  </Badge>
                  <span className="text-[11px] font-bold text-slate-500">{res.format}</span>
                </div>
                <h4 className="font-bold text-sm text-slate-950 dark:text-white">
                  {res.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-emerald-200/80 line-clamp-2">
                  {res.summary}
                </p>
              </div>
              <a
                href={`/api/v1/resources/${res.id}/download`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/50 px-3 py-2 text-xs font-bold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Material</span>
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-4">
          <h4 className="font-extrabold text-sm text-slate-950 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-orange-600" />
            <span>Request a Study Guide</span>
          </h4>
          <FormField label="Topic Needed" htmlFor="sr-topic" required>
            <Input
              id="sr-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., JWT Refresh Flow Cheatsheet"
            />
          </FormField>
          <FormField label="Format" htmlFor="sr-fmt">
            <Select
              id="sr-fmt"
              value={preferredFormat}
              onChange={(e) => setPreferredFormat(e.target.value)}
            >
              <option value="PDF Guide">PDF Guide</option>
              <option value="Code Repo">Code Repo</option>
              <option value="Interactive Notebook">Interactive Notebook</option>
            </Select>
          </FormField>
          <FormField label="Notes" htmlFor="sr-notes">
            <Textarea
              id="sr-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormField>
          <Button
            variant="accent"
            loading={createRequest.isPending}
            disabled={topic.trim().length < 3}
            onClick={() => createRequest.mutate()}
          >
            Submit Request
          </Button>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <h4 className="font-extrabold text-sm text-slate-950 dark:text-white">
            My Resource Requests
          </h4>
          {(requestsData?.data ?? []).length === 0 ? (
            <EmptyState
              title="No requests yet"
              description="Submitted topic requests appear with status updates here."
            />
          ) : (
            <div className="space-y-2.5">
              {(requestsData?.data ?? []).map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">
                      {r.topic}
                    </p>
                    <p className="text-xs text-slate-500">{r.preferredFormat}</p>
                  </div>
                  <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
