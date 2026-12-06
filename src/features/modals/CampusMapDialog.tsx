import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import type { SiteSettingsDTO } from '@shared/types/domain';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';

interface CampusMapDialogProps {
  open: boolean;
  onClose: () => void;
  settings?: SiteSettingsDTO;
}

export const CampusMapDialog: React.FC<CampusMapDialogProps> = ({
  open,
  onClose,
  settings,
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nexus Learning Campus · Bengaluru"
      subtitle="Headquarters & Engineering Labs"
      maxWidthClass="max-w-lg"
      footer={
        <Button onClick={onClose} className="w-full">
          Close Directions
        </Button>
      }
    >
      <div className="space-y-4 text-xs text-[var(--text-body)]">
        <div className="rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-default)] p-5 space-y-2">
          <p className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[var(--accent-secondary)]" />
            <span>Campus Address</span>
          </p>
          <p>
            {settings?.campusAddress ??
              '#42, Knowledge Park, Tech Innovation Hub, Outer Ring Road, Bengaluru 560103'}
          </p>
          <p className="text-[var(--accent-secondary)] font-semibold pt-1">
            Nearest Transit: Bellandur Gate / Ecospace Shuttle Stop (4 min walk)
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[var(--accent-secondary)]" /> Front Desk
            </div>
            <div className="mt-1 tabular-nums">
              {settings?.supportPhone ?? '+91 98765 43210'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[var(--accent-secondary)]" /> Campus Visits
            </div>
            <div className="mt-1">{settings?.supportEmail ?? 'support@d2learning.in'}</div>
          </div>
        </div>
      </div>
    </Dialog>
  );
};
