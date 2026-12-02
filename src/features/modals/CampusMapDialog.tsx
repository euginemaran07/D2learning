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
      <div className="space-y-4 text-xs text-slate-600 dark:text-emerald-100/80">
        <div className="rounded-2xl bg-emerald-50/80 dark:bg-[#051a11] border border-emerald-200 dark:border-emerald-900 p-5 space-y-2">
          <p className="text-sm font-bold text-[#063a23] dark:text-emerald-300 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#ea580c]" />
            <span>Campus Address</span>
          </p>
          <p>
            {settings?.campusAddress ??
              '#42, Knowledge Park, Tech Innovation Hub, Outer Ring Road, Bengaluru 560103'}
          </p>
          <p className="text-emerald-800 dark:text-emerald-400 font-semibold pt-1">
            Nearest Transit: Bellandur Gate / Ecospace Shuttle Stop (4 min walk)
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#051a11] border border-slate-100 dark:border-emerald-900">
            <div className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-orange-500" /> Front Desk
            </div>
            <div className="mt-1 tabular-nums">
              {settings?.supportPhone ?? '+91 98765 43210'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#051a11] border border-slate-100 dark:border-emerald-900">
            <div className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-orange-500" /> Campus Visits
            </div>
            <div className="mt-1">{settings?.supportEmail ?? 'support@d2learning.in'}</div>
          </div>
        </div>
      </div>
    </Dialog>
  );
};
