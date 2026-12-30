import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { ReferCandidateModal } from '../ReferCandidateModal';

export interface LayoutOutletContext {
  globalSearch: string;
  country: string;
  openReferModal: (reqId?: string) => void;
}

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [country, setCountry] = useState('');
  const [referOpen, setReferOpen] = useState(false);
  const [referReqId, setReferReqId] = useState<string | undefined>(undefined);

  const openReferModal = (reqId?: string) => {
    setReferReqId(reqId);
    setReferOpen(true);
  };

  return (
    <div className="min-h-screen flex bg-canvas">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          globalSearch={globalSearch}
          onSearchChange={setGlobalSearch}
          country={country}
          onCountryChange={setCountry}
          onOpenRefer={() => openReferModal()}
        />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
          <Outlet context={{ globalSearch, country, openReferModal } satisfies LayoutOutletContext} />
        </main>
      </div>

      <ReferCandidateModal
        open={referOpen}
        onClose={() => setReferOpen(false)}
        initialReqId={referReqId}
      />
    </div>
  );
}
