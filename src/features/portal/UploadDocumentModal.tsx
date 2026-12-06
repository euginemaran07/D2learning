import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload } from 'lucide-react';
import type { CourseDTO, FileDTO, PaginatedResponse } from '@shared/types/domain';
import { api, getErrorMessage } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { useToast } from '../../components/ui/Toast';

interface UploadDocumentModalProps {
  open: boolean;
  onClose: () => void;
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({ open, onClose }) => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [docType, setDocType] = useState('WORKSHEET');
  const [visibility, setVisibility] = useState<'public' | 'enrolled' | 'selected'>('selected');
  const [webViewOnly, setWebViewOnly] = useState(true);
  const [courseId, setCourseId] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const { data: coursesRes } = useQuery({
    queryKey: ['courses', 'upload-modal'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=50'),
    enabled: open,
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('Please choose a PDF or image file to upload');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('visibility', visibility === 'public' ? 'public' : 'enrolled');
      if (courseId) formData.append('courseId', courseId);

      const uploaded = await api.post<{ data: FileDTO }>('/files', formData);
      return api.post('/documents', {
        title: title.trim() || file.name,
        description: description.trim(),
        docType,
        visibility,
        webViewOnly,
        courseId: courseId || null,
        fileId: uploaded.data.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['teacher'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-overview'] });
      showToast('Document uploaded and added to the hub.');
      setTitle('');
      setDescription('');
      setFile(null);
      onClose();
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Upload Document"
      subtitle="Add worksheet, guide, or study material (PDF / PNG / JPG)"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          uploadMutation.mutate();
        }}
        className="space-y-4"
      >
        <FormField label="Document Title" htmlFor="doc-title" required>
          <Input
            id="doc-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Module 14: Distributed Consensus Worksheet"
            required
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Type Tag" htmlFor="doc-type" required>
            <Select id="doc-type" value={docType} onChange={(e) => setDocType(e.target.value)}>
              <option value="WORKSHEET">WORKSHEET</option>
              <option value="NOTE">NOTE</option>
              <option value="GUIDE">GUIDE</option>
              <option value="SYLLABUS">SYLLABUS</option>
            </Select>
          </FormField>

          <FormField label="Visibility" htmlFor="doc-vis" required>
            <Select
              id="doc-vis"
              value={visibility}
              onChange={(e) =>
                setVisibility(e.target.value as 'public' | 'enrolled' | 'selected')
              }
            >
              <option value="selected">Selected Students (Send)</option>
              <option value="enrolled">All Enrolled Course Students</option>
              <option value="public">Public (Study Notes Page)</option>
            </Select>
          </FormField>
        </div>

        <FormField label="Linked Course (Optional)" htmlFor="doc-course">
          <Select
            id="doc-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
          >
            <option value="">General Academy Library</option>
            {(coursesRes?.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Description" htmlFor="doc-desc">
          <Textarea
            id="doc-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief instructions or topics covered..."
          />
        </FormField>

        <FormField label="Choose File" htmlFor="doc-file" required>
          <input
            id="doc-file"
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full text-xs text-[var(--text-muted)] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[var(--accent-primary)] file:text-white hover:file:bg-[var(--accent-primary-hover)]"
          />
        </FormField>

        <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer">
          <input
            type="checkbox"
            checked={webViewOnly}
            onChange={(e) => setWebViewOnly(e.target.checked)}
            className="w-4 h-4 rounded border-[var(--border-strong)] text-[var(--accent-primary)]"
          />
          <span>Web View Only (Disable direct download &amp; enable watermarked viewer)</span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="amber"
            loading={uploadMutation.isPending}
            disabled={!file}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Document</span>
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
