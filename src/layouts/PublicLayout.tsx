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
const IntroDialog = lazy(() =>
  import('../features/modals/IntroDialog').then((m) => ({ default: m.IntroDialog }))
);
const CampusMapDialog = lazy(() =>
  import('../features/modals/CampusMapDialog').then((m) => ({ default: m.CampusMapDialog }))
);

export interface PublicOutletContext {
  openCounseling: (defaultTrack?: string) => void;
  openIntro: () => void;
  openDirections: () => void;
  settings?: SiteSettingsDTO;
}

export const PublicLayout: React.FC = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [counselingOpen, setCounselingOpen] = useState(false);
  const [counselingTrack, setCounselingTrack] = useState<string | undefined>(undefined);
  const [introOpen, setIntroOpen] = useState(false);
  const [directionsOpen, setDirectionsOpen] = useState(false);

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
    openIntro: () => setIntroOpen(true),
    openDirections: () => setDirectionsOpen(true),
    settings,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fafdfb] dark:bg-[#04140d] text-slate-900 dark:text-emerald-50">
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
        {searchOpen && (
          <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
        )}
        {counselingOpen && (
          <CounselingDialog
            open={counselingOpen}
            defaultTrack={counselingTrack}
            slots={settings?.counselingSlots}
            onClose={() => setCounselingOpen(false)}
          />
        )}
        {introOpen && (
          <IntroDialog open={introOpen} onClose={() => setIntroOpen(false)} />
        )}
        {directionsOpen && (
          <CampusMapDialog
            open={directionsOpen}
            settings={settings}
            onClose={() => setDirectionsOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
};
