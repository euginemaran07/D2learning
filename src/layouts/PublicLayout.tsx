import React, { Suspense, lazy, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettingsDTO } from '@shared/types/domain';
import { api } from '../lib/api';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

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
  openIntro: () => void;
  openDirections: () => void;
  settings?: SiteSettingsDTO;
}

export const PublicLayout: React.FC = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [counselingOpen, setCounselingOpen] = useState(false);
  const [counselingTrack, setCounselingTrack] = useState<string | undefined>(undefined);
  const [regOpen, setRegOpen] = useState(false);
  const [regCourseId, setRegCourseId] = useState<string | undefined>(undefined);
  const [regLevel, setRegLevel] = useState<string | undefined>(undefined);

  const { data: settingsRes } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get<{ data: SiteSettingsDTO }>('/settings'),
    staleTime: 5 * 60_000,
  });

  const settings = settingsRes?.data;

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
    openIntro: () => setCounselingOpen(true),
    openDirections: () => setCounselingOpen(true),
    settings,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1226] text-[#172347] dark:text-slate-100">
      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        supportPhone={settings?.supportPhone}
        supportEmail={settings?.supportEmail}
      />

      <main id="main-content" className="flex-1 flex flex-col">
        <Outlet context={outletContext} />
      </main>

      <Footer
        campusAddress={settings?.campusAddress}
        supportPhone={settings?.supportPhone}
        supportEmail={settings?.supportEmail}
      />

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
