import React from 'react';
import type { MentorDTO } from '@shared/types/domain';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';

interface MentorDialogProps {
  mentor: MentorDTO | null;
  onClose: () => void;
  onBookCall: () => void;
}

export const MentorDialog: React.FC<MentorDialogProps> = ({
  mentor,
  onClose,
  onBookCall,
}) => {
  return (
    <Dialog
      open={Boolean(mentor)}
      onClose={onClose}
      title={mentor?.name ?? ''}
      subtitle={mentor?.role}
      maxWidthClass="max-w-lg"
      footer={
        <Button
          variant="accent"
          className="w-full"
          onClick={() => {
            onClose();
            onBookCall();
          }}
        >
          Book 1-on-1 Advisory Session
        </Button>
      }
    >
      {mentor && (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar initials={mentor.initials} size="lg" tone={mentor.accentTone} />
            <div>
              <p className="text-xs font-bold text-orange-600 dark:text-orange-400">
                {mentor.badge}
              </p>
              <p className="text-xs text-slate-500 dark:text-emerald-200/75 mt-0.5">
                {mentor.studentsMentored} mentored · {mentor.experienceYears}
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-emerald-100/85 leading-relaxed">
            {mentor.bio}
          </p>

          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-[#051a11] border border-emerald-100 dark:border-emerald-900 text-xs space-y-1.5">
            <div>
              <strong className="text-[#063a23] dark:text-emerald-300">Core Stack: </strong>
              <span className="text-slate-700 dark:text-emerald-100">{mentor.coreSkills}</span>
            </div>
            <div>
              <strong className="text-[#063a23] dark:text-emerald-300">Live Office Hours: </strong>
              <span className="text-slate-700 dark:text-emerald-100">{mentor.officeHours}</span>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
};
