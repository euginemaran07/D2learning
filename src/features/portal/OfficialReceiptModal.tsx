import React from 'react';
import { Printer } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { InvoiceDTO, SiteSettingsDTO } from '@shared/types/domain';
import { api } from '../../lib/api';
import { CONTENT_CONFIG, formatCurrencyInr } from '../../config/content';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Skeleton } from '../../components/ui/Skeleton';

interface OfficialReceiptModalProps {
  invoiceId: string | null;
  onClose: () => void;
}

export const OfficialReceiptModal: React.FC<OfficialReceiptModalProps> = ({
  invoiceId,
  onClose,
}) => {
  const { data, isLoading } = useQuery({
    queryKey: ['invoice-receipt', invoiceId],
    queryFn: () =>
      api.get<{ data: InvoiceDTO; settings: SiteSettingsDTO }>(
        `/invoices/${invoiceId}/receipt`
      ),
    enabled: Boolean(invoiceId),
  });

  const inv = data?.data;
  const settings = data?.settings;

  return (
    <Dialog
      open={Boolean(invoiceId)}
      onClose={onClose}
      title="Official Tuition Receipt"
      subtitle={inv ? `Receipt #${inv.receiptNo}` : 'Loading receipt...'}
      footer={
        <div className="flex justify-end gap-2 print:hidden">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button variant="navy" onClick={() => window.print()}>
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </Button>
        </div>
      }
    >
      {isLoading || !inv ? (
        <Skeleton className="h-56 w-full" />
      ) : (
        <div className="space-y-5 text-sm">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-lg font-bold text-[#0c462e]">
                {settings?.academyName ?? CONTENT_CONFIG.brandName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {settings?.campusAddress ?? CONTENT_CONFIG.campusAddress}
              </p>
              <p className="text-xs text-slate-500">
                {settings?.supportEmail ?? CONTENT_CONFIG.supportEmail} ·{' '}
                {settings?.supportPhone ?? CONTENT_CONFIG.supportPhone}
              </p>
            </div>
            <Badge tone={inv.status === 'paid' ? 'green' : 'amber'}>
              {inv.status.toUpperCase()}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs bg-[#f0faf5] p-4 rounded-2xl border border-emerald-100">
            <div>
              <p className="text-slate-500 font-bold uppercase">Student Name</p>
              <p className="font-bold text-slate-900 mt-0.5">
                {inv.studentName ?? inv.studentId}
              </p>
              {inv.rollNo && <p className="font-mono text-slate-500 mt-0.5">{inv.rollNo}</p>}
            </div>
            <div className="text-right">
              <p className="text-slate-500 font-bold uppercase">Receipt Number</p>
              <p className="font-mono font-bold text-slate-900 mt-0.5">{inv.receiptNo}</p>
              <p className="text-slate-500 mt-0.5">
                Due: {inv.dueDate} {inv.paidAt ? `· Paid: ${inv.paidAt.slice(0, 10)}` : ''}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-[#f0faf5] text-xs font-bold uppercase text-slate-500">
              <span>Description</span>
              <span>Amount</span>
            </div>
            <div className="flex items-center justify-between px-4 py-4 text-sm">
              <div>
                <p className="font-bold text-slate-900">{inv.description}</p>
                {inv.courseTitle && (
                  <p className="text-xs text-slate-500">{inv.courseTitle}</p>
                )}
              </div>
              <p className="text-lg font-bold text-emerald-700 tabular-nums">
                {formatCurrencyInr(inv.amountInr)}
              </p>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
};
