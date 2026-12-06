import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import type {
  CourseDTO,
  FaqDTO,
  PaginatedResponse,
  ResourceCategory,
  ResourceDTO,
  ResourceFormat,
  ResourceRequestDTO,
  ResourceRequestStatus,
  ResourceVisibility,
  SiteSettingsDTO,
} from '@shared/types/domain';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { Tabs } from '../../components/ui/Tabs';
import { useToast } from '../../components/ui/Toast';
import { api, getErrorMessage } from '../../lib/api';
import { statusTone } from '../portal/statusTone';
import { uploadPortalFile } from '../portal/uploadHelper';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export const AdminContentTab: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<'resources' | 'requests' | 'faqs' | 'settings'>(
    'resources'
  );

  // Data
  const { data: resourcesData } = useQuery({
    queryKey: ['admin-resources'],
    queryFn: () =>
      api.get<PaginatedResponse<ResourceDTO>>('/resources?limit=100&visibility=all'),
  });
  const { data: coursesData } = useQuery({
    queryKey: ['admin-courses-res'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=100&status=all'),
  });
  const { data: requestsData } = useQuery({
    queryKey: ['admin-resource-requests'],
    queryFn: () =>
      api.get<PaginatedResponse<ResourceRequestDTO>>('/resource-requests?limit=100'),
    enabled: subTab === 'requests',
  });
  const { data: faqsData } = useQuery({
    queryKey: ['admin-faqs'],
    queryFn: () => api.get<{ data: FaqDTO[] }>('/faqs'),
    enabled: subTab === 'faqs',
  });
  const { data: settingsData } = useQuery({
    queryKey: ['site-settings'],
    queryFn: () => api.get<{ data: SiteSettingsDTO }>('/settings'),
    enabled: subTab === 'settings',
  });

  // Resource modal
  const [resModalOpen, setResModalOpen] = useState(false);
  const [rTitle, setRTitle] = useState('');
  const [rSlug, setRSlug] = useState('');
  const [rSummary, setRSummary] = useState('');
  const [rDomain, setRDomain] = useState('Web & Full-Stack');
  const [rCat, setRCat] = useState<ResourceCategory>('Study Notes');
  const [rFormat, setRFormat] = useState<ResourceFormat>('PDF Guide');
  const [rVisibility, setRVisibility] = useState<ResourceVisibility>('public');
  const [rCourseId, setRCourseId] = useState('');
  const [rFileId, setRFileId] = useState<string | null>(null);
  const [rUploadedName, setRUploadedName] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const uploaded = await uploadPortalFile(file, {
        visibility: rVisibility,
        courseId: rCourseId || null,
      });
      setRFileId(uploaded.id);
      setRUploadedName(uploaded.originalName);
      showToast(`Uploaded ${uploaded.originalName}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploadingFile(false);
    }
  };

  const createResource = useMutation({
    mutationFn: () =>
      api.post('/resources', {
        title: rTitle,
        slug: rSlug || slugify(rTitle),
        summary: rSummary,
        domain: rDomain,
        category: rCat,
        format: rFormat,
        formatLabel: rFormat,
        visibility: rVisibility,
        courseId: rCourseId || null,
        fileId: rFileId,
        previewSections: [
          {
            heading: 'Overview',
            content: rSummary,
          },
        ],
        accentColor: 'emerald',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resources'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      setResModalOpen(false);
      setRTitle('');
      setRSlug('');
      setRSummary('');
      setRFileId(null);
      setRUploadedName('');
      showToast('Resource published.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteResource = useMutation({
    mutationFn: (id: string) => api.delete(`/resources/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resources'] });
      showToast('Resource deleted.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const updateRequest = useMutation({
    mutationFn: (payload: { id: string; status: ResourceRequestStatus }) =>
      api.patch(`/resource-requests/${payload.id}`, { status: payload.status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resource-requests'] });
      showToast('Request status updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // FAQ state
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqOrder, setFaqOrder] = useState('1');

  const createFaq = useMutation({
    mutationFn: () =>
      api.post('/faqs', {
        question: faqQ,
        answer: faqA,
        sortOrder: Number(faqOrder) || 0,
        isPublished: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
      setFaqQ('');
      setFaqA('');
      showToast('FAQ added.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteFaq = useMutation({
    mutationFn: (id: string) => api.delete(`/faqs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
      showToast('FAQ deleted.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Settings form state
  const [sName, setSName] = useState('');
  const [sTagline, setSTagline] = useState('');
  const [sPhone, setSPhone] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sAddress, setSAddress] = useState('');
  const [sWeekday, setSWeekday] = useState('');
  const [sSat, setSSat] = useState('');
  const [sSun, setSSun] = useState('');
  const [sCohort, setSCohort] = useState('');
  const [sSlotsText, setSSlotsText] = useState('');

  useEffect(() => {
    const d = settingsData?.data;
    if (!d) return;
    setSName(d.academyName);
    setSTagline(d.tagline);
    setSPhone(d.supportPhone);
    setSEmail(d.supportEmail);
    setSAddress(d.campusAddress);
    setSWeekday(d.workingHoursWeekday);
    setSSat(d.workingHoursSaturday);
    setSSun(d.workingHoursSunday);
    setSCohort(d.nextCohortLabel);
    setSSlotsText(d.counselingSlots.join('\n'));
  }, [settingsData]);

  const saveSettings = useMutation({
    mutationFn: () =>
      api.put('/settings', {
        academyName: sName,
        tagline: sTagline,
        supportPhone: sPhone,
        supportEmail: sEmail,
        campusAddress: sAddress,
        workingHoursWeekday: sWeekday,
        workingHoursSaturday: sSat,
        workingHoursSunday: sSun,
        nextCohortLabel: sCohort,
        counselingSlots: sSlotsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        highlights: settingsData?.data.highlights ?? [
          { label: 'Mentorship Format', value: 'Live Cohort + 1:1' },
        ],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
      showToast('Academy settings saved.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const resourceCols: ColumnDef<ResourceDTO>[] = [
    {
      key: 'title',
      header: 'Resource',
      render: (r) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{r.title}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {r.category} · {r.format}
          </p>
        </div>
      ),
    },
    {
      key: 'visibility',
      header: 'Visibility',
      render: (r) => (
        <Badge tone={r.visibility === 'public' ? 'emerald' : 'amber'}>{r.visibility}</Badge>
      ),
    },
    {
      key: 'downloads',
      header: 'Downloads',
      render: (r) => (
        <span className="text-xs font-bold tabular-nums">{r.downloadsCount}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <Button size="sm" variant="ghost" onClick={() => deleteResource.mutate(r.id)}>
          <Trash2 className="w-4 h-4 text-red-600" />
        </Button>
      ),
    },
  ];

  const reqCols: ColumnDef<ResourceRequestDTO>[] = [
    {
      key: 'topic',
      header: 'Requested Topic',
      render: (req) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{req.topic}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {req.preferredFormat} {req.requesterEmail ? `· ${req.requesterEmail}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (req) => (
        <Select
          value={req.status}
          className="py-1.5 text-xs w-32"
          aria-label={`Status for ${req.topic}`}
          onChange={(e) =>
            updateRequest.mutate({
              id: req.id,
              status: e.target.value as ResourceRequestStatus,
            })
          }
        >
          <option value="new">new</option>
          <option value="in_review">in_review</option>
          <option value="fulfilled">fulfilled</option>
          <option value="archived">archived</option>
        </Select>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { id: 'resources', label: 'Resource Library', count: resourcesData?.meta.total },
            { id: 'requests', label: 'Topic Requests', count: requestsData?.meta.total },
            { id: 'faqs', label: 'FAQs', count: faqsData?.data.length },
            { id: 'settings', label: 'Academy Settings' },
          ]}
          value={subTab}
          onChange={setSubTab}
        />

        {subTab === 'resources' && (
          <Button size="sm" variant="accent" onClick={() => setResModalOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Upload Resource</span>
          </Button>
        )}
      </div>

      {subTab === 'resources' && (
        <Table
          data={resourcesData?.data ?? []}
          columns={resourceCols}
          rowKey={(r) => r.id}
          emptyState={
            <EmptyState title="No resources" description="Upload guides or lecture sheets." />
          }
        />
      )}

      {subTab === 'requests' && (
        <Table
          data={requestsData?.data ?? []}
          columns={reqCols}
          rowKey={(r) => r.id}
          emptyState={
            <EmptyState
              title="No topic requests"
              description="Learner guide requests appear here."
            />
          }
        />
      )}

      {subTab === 'faqs' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-6 space-y-4">
            <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
              Add FAQ Entry
            </h3>
            <FormField label="Question" htmlFor="fq-q" required>
              <Input id="fq-q" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} />
            </FormField>
            <FormField label="Answer" htmlFor="fq-a" required>
              <Textarea
                id="fq-a"
                rows={4}
                value={faqA}
                onChange={(e) => setFaqA(e.target.value)}
              />
            </FormField>
            <FormField label="Sort Order" htmlFor="fq-o">
              <Input
                id="fq-o"
                type="number"
                value={faqOrder}
                onChange={(e) => setFaqOrder(e.target.value)}
              />
            </FormField>
            <Button
              variant="accent"
              loading={createFaq.isPending}
              disabled={faqQ.trim().length < 5 || faqA.trim().length < 10}
              onClick={() => createFaq.mutate()}
            >
              Add FAQ
            </Button>
          </div>
          <div className="lg:col-span-3 space-y-3">
            {(faqsData?.data ?? []).map((f) => (
              <div
                key={f.id}
                className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-4 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge tone={statusTone(f.isPublished ? 'published' : 'draft')}>
                      #{f.sortOrder}
                    </Badge>
                    <p className="font-bold text-sm text-[var(--text-primary)]">
                      {f.question}
                    </p>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{f.answer}</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => deleteFaq.mutate(f.id)}>
                  <Trash2 className="w-4 h-4 text-[var(--danger-text)]" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'settings' && (
        <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-6 space-y-5">
          <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
            Academy Profile, Working Hours & Counseling Slots
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Academy Name" htmlFor="st-name">
              <Input id="st-name" value={sName} onChange={(e) => setSName(e.target.value)} />
            </FormField>
            <FormField label="Next Cohort Banner Label" htmlFor="st-cohort">
              <Input
                id="st-cohort"
                value={sCohort}
                onChange={(e) => setSCohort(e.target.value)}
              />
            </FormField>
            <FormField label="Support Phone" htmlFor="st-phone">
              <Input
                id="st-phone"
                value={sPhone}
                onChange={(e) => setSPhone(e.target.value)}
              />
            </FormField>
            <FormField label="Support Email" htmlFor="st-email">
              <Input
                id="st-email"
                value={sEmail}
                onChange={(e) => setSEmail(e.target.value)}
              />
            </FormField>
          </div>
          <FormField label="Tagline" htmlFor="st-tag">
            <Input
              id="st-tag"
              value={sTagline}
              onChange={(e) => setSTagline(e.target.value)}
            />
          </FormField>
          <FormField label="Campus Address" htmlFor="st-addr">
            <Input
              id="st-addr"
              value={sAddress}
              onChange={(e) => setSAddress(e.target.value)}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Mon–Fri Hours" htmlFor="st-wk">
              <Input
                id="st-wk"
                value={sWeekday}
                onChange={(e) => setSWeekday(e.target.value)}
              />
            </FormField>
            <FormField label="Saturday Hours" htmlFor="st-sat">
              <Input id="st-sat" value={sSat} onChange={(e) => setSSat(e.target.value)} />
            </FormField>
            <FormField label="Sunday Hours" htmlFor="st-sun">
              <Input id="st-sun" value={sSun} onChange={(e) => setSSun(e.target.value)} />
            </FormField>
          </div>
          <FormField
            label="Available Counseling Slots (one per line)"
            htmlFor="st-slots"
            hint="Students pick from these slots when booking counseling."
          >
            <Textarea
              id="st-slots"
              rows={4}
              value={sSlotsText}
              onChange={(e) => setSSlotsText(e.target.value)}
            />
          </FormField>
          <Button
            variant="accent"
            loading={saveSettings.isPending}
            onClick={() => saveSettings.mutate()}
          >
            <Save className="w-4 h-4" />
            <span>Save Site Settings</span>
          </Button>
        </div>
      )}

      {/* Resource Upload Dialog */}
      <Dialog
        open={resModalOpen}
        onClose={() => setResModalOpen(false)}
        title="Add Study Resource"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Title" htmlFor="rm-title" required>
              <Input
                id="rm-title"
                value={rTitle}
                onChange={(e) => {
                  setRTitle(e.target.value);
                  setRSlug(slugify(e.target.value));
                }}
              />
            </FormField>
            <FormField label="Domain" htmlFor="rm-dom" required>
              <Input
                id="rm-dom"
                value={rDomain}
                onChange={(e) => setRDomain(e.target.value)}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Category" htmlFor="rm-cat">
              <Select
                id="rm-cat"
                value={rCat}
                onChange={(e) => setRCat(e.target.value as ResourceCategory)}
              >
                <option value="Study Notes">Study Notes</option>
                <option value="Tutorials & Walkthroughs">Tutorials & Walkthroughs</option>
                <option value="Practice Sets & Labs">Practice Sets & Labs</option>
                <option value="Career Guides & Interview Prep">
                  Career Guides & Interview Prep
                </option>
              </Select>
            </FormField>
            <FormField label="Format" htmlFor="rm-fmt">
              <Select
                id="rm-fmt"
                value={rFormat}
                onChange={(e) => setRFormat(e.target.value as ResourceFormat)}
              >
                <option value="PDF Guide">PDF Guide</option>
                <option value="Code Repo">Code Repo</option>
                <option value="Interactive Notebook">Interactive Notebook</option>
              </Select>
            </FormField>
            <FormField label="Visibility" htmlFor="rm-vis">
              <Select
                id="rm-vis"
                value={rVisibility}
                onChange={(e) => setRVisibility(e.target.value as ResourceVisibility)}
              >
                <option value="public">Public</option>
                <option value="enrolled">Enrolled Only</option>
              </Select>
            </FormField>
          </div>
          {rVisibility === 'enrolled' && (
            <FormField label="Linked Course" htmlFor="rm-course">
              <Select
                id="rm-course"
                value={rCourseId}
                onChange={(e) => setRCourseId(e.target.value)}
              >
                <option value="">Select course...</option>
                {(coursesData?.data ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </FormField>
          )}
          <FormField label="Summary" htmlFor="rm-sum" required>
            <Textarea
              id="rm-sum"
              rows={3}
              value={rSummary}
              onChange={(e) => setRSummary(e.target.value)}
            />
          </FormField>
          <FormField label="Attach File (optional PDF / ZIP / TXT)" htmlFor="rm-file">
            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-default)] p-4 text-xs font-bold text-[var(--text-muted)] cursor-pointer hover:bg-[var(--surface-tint)]">
              <Upload className="w-4 h-4" />
              <span>
                {uploadingFile
                  ? 'Uploading...'
                  : rUploadedName || 'Choose file to upload (max 10 MB)'}
              </span>
              <input
                id="rm-file"
                type="file"
                className="sr-only"
                onChange={handleFileUpload}
              />
            </label>
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setResModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              loading={createResource.isPending}
              disabled={rTitle.trim().length < 3 || rSummary.trim().length < 10}
              onClick={() => createResource.mutate()}
            >
              Publish Resource
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
