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

export const MentorDialog: React.FC<MentorDialogProps> = ({ mentor, onClose, onBookCall }) => {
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
              <p className="text-xs font-bold text-[var(--accent-secondary)]">
                {mentor.badge}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {mentor.studentsMentored} mentored · {mentor.experienceYears}
              </p>
            </div>
          </div>

          <p className="text-sm text-[var(--text-body)] leading-relaxed">{mentor.bio}</p>

          <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-subtle)] text-xs space-y-1.5">
            <div>
              <strong className="text-[var(--accent-primary)]">Core Stack: </strong>
              <span className="text-[var(--text-body)]">{mentor.coreSkills}</span>
            </div>
            <div>
              <strong className="text-[var(--accent-primary)]">Live Office Hours: </strong>
              <span className="text-[var(--text-body)]">{mentor.officeHours}</span>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
};
