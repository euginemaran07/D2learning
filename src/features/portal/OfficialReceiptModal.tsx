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
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {settings?.academyName ?? CONTENT_CONFIG.brandName}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {settings?.campusAddress ?? CONTENT_CONFIG.campusAddress}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {settings?.supportEmail ?? CONTENT_CONFIG.supportEmail} ·{' '}
                {settings?.supportPhone ?? CONTENT_CONFIG.supportPhone}
              </p>
            </div>
            <Badge tone={inv.status === 'paid' ? 'green' : 'amber'}>
              {inv.status.toUpperCase()}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs bg-[var(--surface-tint)] p-4 rounded-2xl border border-[var(--border-subtle)]">
            <div>
              <p className="text-[var(--text-muted)] font-bold uppercase">Student Name</p>
              <p className="font-bold text-[var(--text-primary)] mt-0.5">
                {inv.studentName ?? inv.studentId}
              </p>
              {inv.rollNo && (
                <p className="font-mono text-[var(--text-muted)] mt-0.5">{inv.rollNo}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-[var(--text-muted)] font-bold uppercase">Receipt Number</p>
              <p className="font-mono font-bold text-[var(--text-primary)] mt-0.5">
                {inv.receiptNo}
              </p>
              <p className="text-[var(--text-muted)] mt-0.5">
                Due: {inv.dueDate} {inv.paidAt ? `· Paid: ${inv.paidAt.slice(0, 10)}` : ''}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-[var(--surface-tint)] text-xs font-bold uppercase text-[var(--text-muted)]">
              <span>Description</span>
              <span>Amount</span>
            </div>
            <div className="flex items-center justify-between px-4 py-4 text-sm">
              <div>
                <p className="font-bold text-[var(--text-primary)]">{inv.description}</p>
                {inv.courseTitle && (
                  <p className="text-xs text-[var(--text-muted)]">{inv.courseTitle}</p>
                )}
              </div>
              <p className="text-lg font-bold text-[var(--accent-primary)] tabular-nums">
                {formatCurrencyInr(inv.amountInr)}
              </p>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
};
