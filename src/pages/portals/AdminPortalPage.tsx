import React from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  Settings,
  UserCog,
  Users,
} from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import { PortalLayout, type PortalNavItem } from '../../layouts/PortalLayout';
import { AdminCatalogTab } from '../../features/admin/AdminCatalogTab';
import { AdminContentTab } from '../../features/admin/AdminContentTab';
import { AdminOperationsTab } from '../../features/admin/AdminOperationsTab';
import { AdminOverviewTab } from '../../features/admin/AdminOverviewTab';
import { AdminUsersTab } from '../../features/admin/AdminUsersTab';
import { ProfileSecurityPanel } from '../../features/portal/ProfileSecurityPanel';

const ADMIN_TABS: PortalNavItem[] = [
  { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
  { id: 'users', label: 'Users & Audit Logs', icon: Users },
  { id: 'catalog', label: 'Courses & Mentors', icon: BookOpen },
  { id: 'operations', label: 'Enrollments & Inbox', icon: ClipboardCheck },
  { id: 'content', label: 'Resources & Settings', icon: Settings },
  { id: 'profile', label: 'My Profile & Security', icon: UserCog },
];

export const AdminPortalPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') ?? 'overview';

  const currentNav = ADMIN_TABS.find((t) => t.id === activeTab) ?? ADMIN_TABS[0]!;

  return (
    <>
      <PageMeta
        title={`Admin Portal · ${currentNav.label}`}
        description="D2 Learning Root Academy executive administration console."
      />
      <PortalLayout
        portalTitle="Admin Console"
        portalRoleLabel="ADMIN"
        navItems={ADMIN_TABS}
        activeTab={currentNav.id}
        onSelectTab={(tab) => setSearchParams({ tab })}
        breadcrumb={currentNav.label}
      >
        {currentNav.id === 'overview' && <AdminOverviewTab />}
        {currentNav.id === 'users' && <AdminUsersTab />}
        {currentNav.id === 'catalog' && <AdminCatalogTab />}
        {currentNav.id === 'operations' && <AdminOperationsTab />}
        {currentNav.id === 'content' && <AdminContentTab />}
        {currentNav.id === 'profile' && <ProfileSecurityPanel />}
      </PortalLayout>
    </>
  );
};

export default AdminPortalPage;
