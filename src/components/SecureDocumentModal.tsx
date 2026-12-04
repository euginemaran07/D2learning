import React, { Suspense, lazy } from 'react';
import type { DocumentDTO } from '@shared/types/domain';
import { useAuth } from '../app/AuthContext';
import { Dialog } from './ui/Dialog';
import { Skeleton } from './ui/Skeleton';

const LazyPdfViewer = lazy(() => import('./SecureDocumentViewer'));

interface SecureDocumentModalProps {
  document: DocumentDTO | null;
  onClose: () => void;
}

export const SecureDocumentModal: React.FC<SecureDocumentModalProps> = ({
  document,
  onClose,
}) => {
  const { user } = useAuth();
  const viewerLabel = user ? `${user.name} (${user.id.slice(0, 8)})` : 'Public Visitor';

  return (
    <Dialog
      open={Boolean(document)}
      onClose={onClose}
      title={document?.title ?? 'Document Viewer'}
      subtitle={document ? `${document.docType} · Secure Web View` : undefined}
      maxWidthClass="max-w-4xl"
    >
      {document && (
        <Suspense
          fallback={
            <div className="space-y-3 py-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-72 w-full" />
            </div>
          }
        >
          <LazyPdfViewer document={document} viewerLabel={viewerLabel} />
        </Suspense>
      )}
    </Dialog>
  );
};
