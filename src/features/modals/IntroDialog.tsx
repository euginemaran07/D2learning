import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';

interface IntroDialogProps {
  open: boolean;
  onClose: () => void;
}

export const IntroDialog: React.FC<IntroDialogProps> = ({ open, onClose }) => {
  const navigate = useNavigate();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Inside D2 Learning Root Academy"
      subtitle="Methodology Overview"
      maxWidthClass="max-w-2xl"
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={() => {
              onClose();
              navigate('/courses');
            }}
          >
            <span>Explore Courses</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900">
          <h3 className="text-xs font-extrabold text-emerald-900 dark:text-emerald-300 mb-1">
            01. Learn Roots
          </h3>
          <p className="text-xs text-slate-600 dark:text-emerald-100/80 leading-relaxed">
            Master first principles in programming, mathematics, electronics, and AI without rote memorization.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-100 dark:border-orange-900/50">
          <h3 className="text-xs font-extrabold text-orange-900 dark:text-orange-300 mb-1">
            02. Practice Labs
          </h3>
          <p className="text-xs text-slate-600 dark:text-emerald-100/80 leading-relaxed">
            Build inside cloud sandboxes and physical microcontroller kits with weekly pull-request reviews.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/50">
          <h3 className="text-xs font-extrabold text-teal-900 dark:text-teal-300 mb-1">
            03. Grow Careers
          </h3>
          <p className="text-xs text-slate-600 dark:text-emerald-100/80 leading-relaxed">
            Graduate with verified GitHub capstones, mock interview scorecards, and direct hiring referrals.
          </p>
        </div>
      </div>
    </Dialog>
  );
};
