import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

const TITLE_MAP: Record<string, string> = {
  '/dashboard': 'Dashboard Overview',
  '/resume-analyzer': 'Resume NLP Analyzer',
  '/careers': 'Career Explorer & Compare',
  '/skill-gaps': 'Skill Gap Analysis',
  '/recommendations': 'AI Recommendations',
  '/projects': 'Portfolio Project Discovery',
  '/roadmap': 'Learning Roadmap',
  '/progress': 'Progress Tracking',
  '/profile': 'Profile & Preferences',
};

export const AppLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const pageTitle = TITLE_MAP[location.pathname] || 'PathFinder AI';

  return (
    <div className="flex min-h-screen bg-background overflow-x-hidden">
      {/* Sidebar (Desktop persistent + Mobile overlay drawer) */}
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          pageTitle={pageTitle}
          onToggleSidebar={() => setMobileOpen(!mobileOpen)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
