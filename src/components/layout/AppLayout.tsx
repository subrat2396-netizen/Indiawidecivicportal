import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { DemoNoticeBanner } from '@/components/common/DemoNoticeBanner';
import { CitySelectorModal } from './CitySelectorModal';
import { CitizenChatbotWidget } from '@/components/ai/CitizenChatbotWidget';

export const AppLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors w-full min-w-0 overflow-x-hidden">
      <DemoNoticeBanner />
      <Navbar />
      <main className="flex-1 w-full min-w-0">
        <Outlet />
      </main>
      <Footer />
      <CitySelectorModal />
      <CitizenChatbotWidget />
    </div>
  );
};
