import React from 'react';
import { Download } from 'lucide-react';
import type { ResourceDTO } from '@shared/types/domain';
import { formatShortCount } from '../../lib/format';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';

interface ResourceDialogProps {
  resource: ResourceDTO | null;
  onClose: () => void;
  onDownload: (resource: ResourceDTO) => void;
}

export const ResourceDialog: React.FC<ResourceDialogProps> = ({
  resource,
  onClose,
  onDownload,
}) => {
  return (
    <Dialog
      open={Boolean(resource)}
      onClose={onClose}
      title={resource?.title ?? ''}
      subtitle={resource ? `${resource.domain} · ${resource.formatLabel}` : undefined}
      maxWidthClass="max-w-2xl"
      footer={
        resource && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              {formatShortCount(resource.downloadsCount)} downloads · Rating {resource.rating}
              /5.0
            </span>
            <Button
              variant="accent"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => onDownload(resource)}
            >
              <Download className="w-4 h-4" />
              <span>Download Full Study Pack</span>
            </Button>
          </div>
        )
      }
    >
      {resource && (
        <div className="space-y-5">
          <p className="text-sm text-[var(--text-body)] leading-relaxed">{resource.summary}</p>

          <div className="space-y-3">
            {resource.previewSections.map((sec) => (
              <div
                key={sec.heading}
                className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-subtle)]"
              >
                <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1.5">
                  {sec.heading}
                </h3>
                <p className="text-sm text-[var(--text-body)] leading-relaxed">
                  {sec.content}
                </p>
              </div>
            ))}
          </div>

          {resource.codeSnippet && (
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Included Reference Snippet
              </h3>
              <pre className="bg-[var(--surface-dark-deep)] text-[var(--text-on-dark)] rounded-2xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{resource.codeSnippet}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
};
