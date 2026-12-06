import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  Receipt,
  ShieldAlert,
} from 'lucide-react';
import type { ParentDashboardDTO } from '@shared/types/domain';
import { api, getErrorMessage } from '../../lib/api';
import { CONTENT_CONFIG, buildWhatsAppUrl } from '../../config/content';
import { PageMeta } from '../../components/PageMeta';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/FormControls';
import { Skeleton } from '../../components/ui/Skeleton';
import {
  ParentAttendanceSection,
  ParentClassesSection,
  ParentHomeworkSection,
  ParentNoticesSection,
  ParentOverviewSection,
  ParentReceiptsSection,
} from '../../features/parent/ParentPortalSections';
import { OfficialReceiptModal } from '../../features/portal/OfficialReceiptModal';
import {
  ReferencePortalShell,
  type SidebarNavGroup,
} from '../../layouts/ReferencePortalShell';

export const ParentPortalPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    () => searchParams.get('studentId') || ''
  );
  const [receiptInvoiceId, setReceiptInvoiceId] = useState<string | null>(null);

  const { data: publicCfgRes } = useQuery({
    queryKey: ['public-config'],
    queryFn: () => api.get<{ data: { enableParentPortal: boolean } }>('/public/config'),
  });

  const parentPortalEnabled = publicCfgRes?.data?.enableParentPortal ?? true;

  const {
    data: overviewRes,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['parent', 'overview', selectedStudentId],
    queryFn: () =>
      api.get<{ data: ParentDashboardDTO }>(
        `/parent/overview${selectedStudentId ? `?studentId=${encodeURIComponent(selectedStudentId)}` : ''}`
      ),
    enabled: parentPortalEnabled,
  });

  const children = useMemo(() => overviewRes?.data?.children ?? [], [overviewRes]);
  const activeChild = overviewRes?.data?.activeChild ?? null;
  const activeStudent = activeChild?.student;

  useEffect(() => {
    if (!selectedStudentId && children[0]?.studentId) {
      setSelectedStudentId(children[0].studentId);
    }
  }, [children, selectedStudentId]);

  const handleSelectChild = (nextId: string) => {
    setSelectedStudentId(nextId);
    const next = new URLSearchParams(searchParams);
    next.set('studentId', nextId);
    setSearchParams(next, { replace: true });
  };

  const querySuffix = selectedStudentId
    ? `?studentId=${encodeURIComponent(selectedStudentId)}`
    : '';

  const parentGroups: SidebarNavGroup[] = [
    {
      items: [
        {
          to: `/parent/dashboard${querySuffix}`,
          label: 'Dashboard',
          icon: <LayoutDashboard className="w-4 h-4" />,
          end: true,
        },
        {
          to: `/parent/notices${querySuffix}`,
          label: 'Notice Board',
          icon: <Megaphone className="w-4 h-4" />,
        },
        {
          to: `/parent/classes${querySuffix}`,
          label: 'Live Classes',
          icon: <CalendarClock className="w-4 h-4" />,
        },
        {
          to: `/parent/homework${querySuffix}`,
          label: 'Homework & Practice',
          icon: <ClipboardList className="w-4 h-4" />,
        },
        {
          to: `/parent/attendance${querySuffix}`,
          label: 'Attendance',
          icon: <CheckCircle2 className="w-4 h-4" />,
        },
        {
          to: `/parent/receipts${querySuffix}`,
          label: 'Tuition & Receipts',
          icon: <Receipt className="w-4 h-4" />,
        },
      ],
    },
  ];

  const whatsappUrl = buildWhatsAppUrl(
    CONTENT_CONFIG.whatsappNumber,
    `Hello ${CONTENT_CONFIG.brandName} Support, I need assistance from the Parent Portal${
      activeStudent ? ` (${activeStudent.studentName}, ${activeStudent.rollNo})` : ''
    }.`
  );

  return (
    <>
      <PageMeta
        title="Parent Portal · Student Progress & Receipts"
        description="D2 Learning Root Academy Parent Portal — Read-only guardian monitoring."
      />
      <ReferencePortalShell
        variant="parent"
        groups={parentGroups}
        sidebarHeaderExtra={
          <div className="space-y-3">
            {activeStudent ? (
              <div className="p-3.5 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-default)] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-secondary)]">
                    {CONTENT_CONFIG.studentPrefixLabel}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[var(--text-muted)]">
                    {activeStudent.rollNo}
                  </span>
                </div>
                <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {activeStudent.studentName}
                </p>
                <p className="text-[11px] font-medium text-[var(--text-muted)] truncate">
                  {activeStudent.levelLabel}
                </p>
              </div>
            ) : (
              <Badge tone="slate">Guardian View</Badge>
            )}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full min-h-10 px-3 rounded-xl border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--surface-tint)] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Contact support</span>
            </a>
          </div>
        }
        topbarLeft={
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              Parent Portal
            </h1>
            {activeStudent && (
              <span className="px-3 py-1 rounded-full bg-[var(--surface-tint)] border border-[var(--border-default)] text-xs font-bold text-[var(--text-primary)]">
                Accompanying: {activeStudent.studentName} ({activeStudent.rollNo})
              </span>
            )}
            {children.length > 1 && (
              <Select
                aria-label="Switch linked student"
                value={selectedStudentId || children[0]?.studentId || ''}
                onChange={(e) => handleSelectChild(e.target.value)}
                className="min-w-44 text-xs py-1.5"
              >
                {children.map((c) => (
                  <option key={c.id} value={c.studentId}>
                    {c.studentName} ({c.rollNo})
                  </option>
                ))}
              </Select>
            )}
          </div>
        }
        topbarRightExtra={
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 min-h-10 px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-bold transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Support</span>
          </a>
        }
      >
        {!parentPortalEnabled ? (
          <Card className="p-8">
            <EmptyState
              title="Parent Portal Currently Disabled"
              description="An administrator has temporarily turned off guardian portal access."
              icon={<ShieldAlert className="w-6 h-6" />}
            />
          </Card>
        ) : error ? (
          <Card className="p-8">
            <EmptyState
              title="Unable to load guardian dashboard"
              description={getErrorMessage(error)}
              icon={<ShieldAlert className="w-6 h-6" />}
            />
          </Card>
        ) : isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-28 w-full rounded-3xl" />
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-3xl" />
              ))}
            </div>
            <Skeleton className="h-52 w-full rounded-3xl" />
          </div>
        ) : !activeChild ? (
          <Card className="p-8">
            <EmptyState
              title="No linked students yet"
              description="Ask an administrator to link your guardian account to a student profile."
              icon={<ShieldAlert className="w-6 h-6" />}
            />
          </Card>
        ) : (
          <Routes>
            <Route
              index
              element={<Navigate to={`/parent/dashboard${querySuffix}`} replace />}
            />
            <Route
              path="dashboard"
              element={
                <ParentOverviewSection
                  childSummary={activeChild}
                  onOpenReceipt={setReceiptInvoiceId}
                />
              }
            />
            <Route
              path="notices"
              element={<ParentNoticesSection childSummary={activeChild} />}
            />
            <Route
              path="classes"
              element={<ParentClassesSection childSummary={activeChild} />}
            />
            <Route
              path="homework"
              element={<ParentHomeworkSection childSummary={activeChild} />}
            />
            <Route
              path="attendance"
              element={<ParentAttendanceSection childSummary={activeChild} />}
            />
            <Route
              path="receipts"
              element={
                <ParentReceiptsSection
                  childSummary={activeChild}
                  onOpenReceipt={setReceiptInvoiceId}
                />
              }
            />
            <Route
              path="*"
              element={<Navigate to={`/parent/dashboard${querySuffix}`} replace />}
            />
          </Routes>
        )}

        <OfficialReceiptModal
          invoiceId={receiptInvoiceId}
          onClose={() => setReceiptInvoiceId(null)}
        />
      </ReferencePortalShell>
    </>
  );
};

export default ParentPortalPage;
