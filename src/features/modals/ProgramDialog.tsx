import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Award } from 'lucide-react';
import type { ProgramDTO } from '@shared/types/domain';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';

interface ProgramDialogProps {
  program: ProgramDTO | null;
  onClose: () => void;
  onBookCounseling: (trackTitle: string) => void;
}

export const ProgramDialog: React.FC<ProgramDialogProps> = ({
  program,
  onClose,
  onBookCounseling,
}) => {
  const navigate = useNavigate();

  return (
    <Dialog
      open={Boolean(program)}
      onClose={onClose}
      title={program?.title ?? ''}
      subtitle={program ? `${program.badge} · ${program.duration}` : undefined}
      maxWidthClass="max-w-2xl"
      footer={
        program && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => {
                onClose();
                onBookCounseling(program.title);
              }}
            >
              Talk to Advisor
            </Button>
            <Button
              variant="accent"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => {
                onClose();
                navigate(`/courses?category=${encodeURIComponent(program.categoryFilter)}`);
              }}
            >
              <span>View Track Courses</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )
      }
    >
      {program && (
        <div className="space-y-6">
          <p className="text-sm text-[var(--text-body)] leading-relaxed">{program.summary}</p>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              Structured Pathway Milestones
            </h3>
            <div className="space-y-3">
              {program.milestones.map((m) => (
                <div
                  key={m.phase}
                  className="p-4 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]"
                >
                  <div className="text-xs font-bold text-[var(--accent-secondary)] mb-1">
                    {m.phase}
                  </div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">{m.title}</div>
                  <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                    {m.details}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--surface-tint)] border border-[var(--border-subtle)] rounded-2xl p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-primary)] mb-2.5">
              Track Deliverables
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {program.deliverables.map((d) => (
                <div
                  key={d}
                  className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <Award className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
                  <span>{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
};
