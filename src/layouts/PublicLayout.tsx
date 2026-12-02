import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettingsDTO } from '@shared/types/domain';
import { api } from '../lib/api';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SearchDialog } from '../features/modals/SearchDialog';
import { CounselingDialog } from '../features/modals/CounselingDialog';
import { IntroDialog } from '../features/modals/IntroDialog';
import { CampusMapDialog } from '../features/modals/CampusMapDialog';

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

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      <CounselingDialog
        open={counselingOpen}
        defaultTrack={counselingTrack}
        slots={settings?.counselingSlots}
        onClose={() => setCounselingOpen(false)}
      />
      <IntroDialog open={introOpen} onClose={() => setIntroOpen(false)} />
      <CampusMapDialog
        open={directionsOpen}
        settings={settings}
        onClose={() => setDirectionsOpen(false)}
      />
    </div>
  );
};
