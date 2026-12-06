import React, { Suspense, lazy, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MessageCircle } from 'lucide-react';
import type { AnnouncementDTO, SiteSettingsDTO } from '@shared/types/domain';
import { api } from '../lib/api';
import { ACADEMY_CONFIG, buildAcademyWhatsAppLink } from '../config/academy';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { OrganizationSchema } from '../components/OrganizationSchema';

const SearchDialog = lazy(() =>
  import('../features/modals/SearchDialog').then((m) => ({ default: m.SearchDialog }))
);
const CounselingDialog = lazy(() =>
  import('../features/modals/CounselingDialog').then((m) => ({ default: m.CounselingDialog }))
);
const CourseRegistrationDialog = lazy(() =>
  import('../features/modals/CourseRegistrationDialog').then((m) => ({
    default: m.CourseRegistrationDialog,
  }))
);

export interface PublicOutletContext {
  openCounseling: (defaultTrack?: string) => void;
  openRegistration: (defaultCourseId?: string, defaultLevel?: string) => void;
  openDirections: () => void;
  settings?: SiteSettingsDTO;
  publicAnnouncements?: AnnouncementDTO[];
}

export const PublicLayout: React.FC = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [counselingOpen, setCounselingOpen] = useState(false);
  const [counselingTrack, setCounselingTrack] = useState<string | undefined>(undefined);
  const [regOpen, setRegOpen] = useState(false);
  const [regCourseId, setRegCourseId] = useState<string | undefined>(undefined);
  const [regLevel, setRegLevel] = useState<string | undefined>(undefined);

  const { data: configRes } = useQuery({
    queryKey: ['public-config'],
    queryFn: () =>
      api.get<{
        data: {
          settings: SiteSettingsDTO;
          publicAnnouncements?: AnnouncementDTO[];
        };
      }>('/public/config'),
    staleTime: 5 * 60_000,
  });

  const settings = configRes?.data?.settings;
  const publicAnnouncements = configRes?.data?.publicAnnouncements ?? [];

  const outletContext: PublicOutletContext = {
    openCounseling: (track?: string) => {
      setCounselingTrack(track);
      setCounselingOpen(true);
    },
    openRegistration: (courseId?: string, level?: string) => {
      setRegCourseId(courseId);
      setRegLevel(level);
      setRegOpen(true);
    },
    openDirections: () => setCounselingOpen(true),
    settings,
    publicAnnouncements,
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[var(--text-primary)]">
      <OrganizationSchema />

      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        supportPhone={settings?.supportPhone ?? ACADEMY_CONFIG.contact.phoneDisplay}
        supportEmail={settings?.supportEmail ?? ACADEMY_CONFIG.contact.email}
      />

      <main id="main-content" className="flex-1 flex flex-col">
        <Outlet context={outletContext} />
      </main>

      <Footer
        campusAddress={settings?.campusAddress ?? ACADEMY_CONFIG.contact.addressPlaceholder}
        supportPhone={settings?.supportPhone ?? ACADEMY_CONFIG.contact.phoneDisplay}
        supportEmail={settings?.supportEmail ?? ACADEMY_CONFIG.contact.email}
      />

      {/* Sticky mobile WhatsApp CTA */}
      <a
        href={buildAcademyWhatsAppLink()}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="md:hidden fixed bottom-4 right-4 z-40 min-h-12 px-4 py-3 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white font-bold text-sm shadow-xl inline-flex items-center gap-2 border-2 border-white/90"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      <Suspense fallback={null}>
        {searchOpen && <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />}
        {counselingOpen && (
          <CounselingDialog
            open={counselingOpen}
            defaultTrack={counselingTrack}
            slots={settings?.counselingSlots}
            onClose={() => setCounselingOpen(false)}
          />
        )}
        {regOpen && (
          <CourseRegistrationDialog
            open={regOpen}
            defaultCourseId={regCourseId}
            defaultLevel={regLevel}
            onClose={() => setRegOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
};
