import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import type {
  BatchDTO,
  DocumentDTO,
  PaginatedResponse,
  StudentProfileDTO,
} from '@shared/types/domain';
import { api, getErrorMessage } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Select } from '../../components/ui/FormControls';
import { useToast } from '../../components/ui/Toast';

interface SendDocumentModalProps {
  document: DocumentDTO | null;
  onClose: () => void;
}

export const SendDocumentModal: React.FC<SendDocumentModalProps> = ({ document, onClose }) => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [batchId, setBatchId] = useState('');

  const { data: studentsRes } = useQuery({
    queryKey: ['student-profiles', 'send-doc'],
    queryFn: () =>
      api.get<PaginatedResponse<StudentProfileDTO>>('/student-profiles?limit=100'),
    enabled: Boolean(document),
  });

  const { data: batchesRes } = useQuery({
    queryKey: ['batches', 'send-doc'],
    queryFn: () => api.get<PaginatedResponse<BatchDTO>>('/batches?limit=50'),
    enabled: Boolean(document),
  });

  const sendMutation = useMutation({
    mutationFn: () => {
      if (!document) throw new Error('No document selected');
      return api.post<{ data: { sentCount: number; totalRecipients: number } }>(
        `/documents/${document.id}/send`,
        {
          studentIds: selectedIds.length > 0 ? selectedIds : undefined,
          batchId: batchId || undefined,
        }
      );
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['teacher'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-overview'] });
      showToast(`Document distributed to ${res.data.totalRecipients} student(s).`);
      setSelectedIds([]);
      setBatchId('');
      onClose();
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const toggleStudent = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <Dialog
      open={Boolean(document)}
      onClose={onClose}
      title="Distribute Teaching Document"
      subtitle={document?.title}
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="send-batch"
            className="block text-xs font-bold uppercase tracking-wider text-slate-600"
          >
            Send to Entire Batch (Optional)
          </label>
          <Select id="send-batch" value={batchId} onChange={(e) => setBatchId(e.target.value)}>
            <option value="">Select batch or pick individual students below</option>
            {(batchesRes?.data ?? []).map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.courseTitle})
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Select Students
          </p>
          <div className="max-h-56 overflow-y-auto rounded-2xl border border-slate-200 dark:border-emerald-900 divide-y divide-slate-200 dark:divide-emerald-900">
            {(studentsRes?.data ?? []).map((st) => (
              <label
                key={st.userId}
                className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#f0faf5] dark:hover:bg-[#082419] cursor-pointer text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{st.studentName}</p>
                  <p className="text-[11px] text-slate-500">
                    {st.rollNo || 'Unassigned'} · {st.studentEmail}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(st.userId)}
                  onChange={() => toggleStudent(st.userId)}
                  className="w-4 h-4 rounded"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="amber"
            disabled={selectedIds.length === 0 && !batchId}
            loading={sendMutation.isPending}
            onClick={() => sendMutation.mutate()}
          >
            <Send className="w-4 h-4" />
            <span>Send Document</span>
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
