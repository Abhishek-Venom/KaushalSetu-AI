/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { JobProvider, useJobContext } from './context/JobContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PopularCategories } from './components/PopularCategories';
import { FeaturedJobsSection } from './components/FeaturedJobsSection';
import { SuccessStoriesSection } from './components/SuccessStoriesSection';
import { AIExplainerSection } from './components/AIExplainerSection';
import { FindJobsView } from './components/FindJobsView';
import { SkillHubView } from './components/SkillHubView';
import { CareerToolsView } from './components/CareerToolsView';
import { CandidateDashboard } from './components/CandidateDashboard';
import { AboutProjectView } from './components/AboutProjectView';
import { AdminConsoleView } from './components/AdminConsoleView';
import { JobDetailsModal } from './components/JobDetailsModal';
import { ApplyJobModal } from './components/ApplyJobModal';
import { JobCompareModal } from './components/JobCompareModal';
import { QuickCommandModal } from './components/QuickCommandModal';
import { AuthPage } from './components/AuthPage';
import { SkillTestTabView } from './components/SkillTestTabView';
import { Footer } from './components/Footer';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { getPageTheme } from './utils/pageTheme';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeView, notification } = useJobContext();
  const theme = getPageTheme(activeView);

  if (activeView === 'skill-test') {
    return (
      <div className="min-h-screen bg-[#F6F8F7] text-slate-800 antialiased font-sans">
        <SkillTestTabView />
      </div>
    );
  }

  return (
    <div
      data-page-theme={theme.id}
      className={`min-h-screen flex flex-col ${theme.canvasClass} text-slate-800 antialiased font-sans transition-colors duration-300`}
    >
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold ${
              notification.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : notification.type === 'info'
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-emerald-50 border-emerald-200 text-emerald-950'
            }`}
          >
            {notification.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : notification.type === 'info' ? (
              <Info className="w-4 h-4 text-amber-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Navigation & Scroll Progress */}
      <Navbar />
      <ScrollProgressBar />

      {/* Main View Router */}
      <div className="flex-1 animate-view-enter" key={activeView}>
        {activeView === 'home' && (
          <main>
            <HeroSection />
            <PopularCategories />
            <FeaturedJobsSection />
            <SuccessStoriesSection />
            <AIExplainerSection />
          </main>
        )}

        {activeView === 'jobs' && <FindJobsView />}

        {activeView === 'skills' && <SkillHubView />}

        {activeView === 'tools' && <CareerToolsView />}

        {activeView === 'dashboard' && <CandidateDashboard />}

        {activeView === 'about' && <AboutProjectView />}

        {activeView === 'admin' && <AdminConsoleView />}

        {activeView === 'auth' && <AuthPage />}
      </div>

      {/* Interactive Global Modals */}
      <JobDetailsModal />
      <ApplyJobModal />
      <JobCompareModal />
      <QuickCommandModal />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <JobProvider>
      <AppContent />
    </JobProvider>
  );
}
