import React, { useState } from 'react';
import { useJobContext, type AppView } from '../context/JobContext';
import { BrandLogo } from './BrandLogo';
import {
  Briefcase,
  User,
  ChevronDown,
  Menu,
  X,
  LogIn,
  LogOut,
  UserPlus,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { formatSessionCountdown, getSessionTimerUrgency } from '../utils/sessionTimer';
import { getPageTheme } from '../utils/pageTheme';

export const Navbar: React.FC = () => {
  const {
    activeView,
    setActiveView,
    openAuthPage,
    currentUser,
    remainingSeconds,
    applications,
    jobs,
    logoutUser,
  } = useJobContext();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

  const timerUrgency = getSessionTimerUrgency(remainingSeconds);
  const theme = getPageTheme(activeView);

  const handleNavClick = (view: AppView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderTimerBadge = (testId: string, compact = false) => {
    if (!currentUser || remainingSeconds <= 0) return null;

    const badgeStyle =
      timerUrgency === 'critical'
        ? 'animate-red-blink bg-red-600 border-red-300 text-white'
        : timerUrgency === 'warning'
        ? 'bg-red-600 border-red-400 text-white shadow-[0_0_12px_rgba(239,68,68,0.7)]'
        : 'bg-[#12372F] border-[#23594D] text-amber-300';

    const titleText =
      timerUrgency === 'critical'
        ? 'Final minute! Session auto-logs out at 00:00'
        : timerUrgency === 'warning'
        ? 'Under 2 minutes remaining in your session'
        : '30-minute login session timer — automatic logout at 00:00';

    return (
      <div
        data-testid={testId}
        data-timer-state={timerUrgency}
        title={titleText}
        aria-label={`Session expires in ${formatSessionCountdown(remainingSeconds)}`}
        className={`flex items-center gap-1.5 ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        } rounded-lg border font-mono font-bold tabular-nums whitespace-nowrap shrink-0 transition-colors ${badgeStyle}`}
      >
        <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
          {timerUrgency === 'critical' && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-200 opacity-90" />
          )}
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${
              timerUrgency === 'critical'
                ? 'bg-white'
                : timerUrgency === 'warning'
                ? 'bg-red-200 ring-2 ring-red-400'
                : 'bg-emerald-400'
            }`}
          />
        </span>
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{formatSessionCountdown(remainingSeconds)}</span>
      </div>
    );
  };

  return (
    <header
      data-testid="site-navbar"
      data-theme-name={theme.themeName}
      className={`sticky top-0 z-40 ${theme.navbarClass} text-white border-b shadow-md transition-colors duration-300`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleNavClick(currentUser ? 'home' : 'auth')}
              className="flex items-center gap-2.5 text-left focus:outline-none group"
              aria-label="KaushalSetu AI Home"
            >
              <BrandLogo size="md" />
              <span className="text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
                KaushalSetu <span className="text-amber-400">AI</span>
              </span>
            </button>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-5 text-xs lg:text-sm font-medium text-slate-200">
            <button
              onClick={() => handleNavClick('home')}
              className={`${theme.navHoverTextClass} transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === 'home' ? theme.navActiveTabClass : 'border-transparent'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleNavClick('jobs')}
              className={`${theme.navHoverTextClass} transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === 'jobs' ? theme.navActiveTabClass : 'border-transparent'
              }`}
            >
              Find Jobs
            </button>
            <button
              onClick={() => handleNavClick('skills')}
              className={`${theme.navHoverTextClass} transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === 'skills' ? theme.navActiveTabClass : 'border-transparent'
              }`}
            >
              Skill Hub
            </button>
            <button
              onClick={() => handleNavClick('tools')}
              className={`${theme.navHoverTextClass} transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === 'tools' ? theme.navActiveTabClass : 'border-transparent'
              }`}
            >
              Career Tools
            </button>
            <button
              onClick={() => handleNavClick('dashboard')}
              className={`flex items-center gap-1.5 ${theme.navHoverTextClass} transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === 'dashboard' ? theme.navActiveTabClass : 'border-transparent'
              }`}
            >
              Dashboard
              {applications.length > 0 && (
                <span className="bg-white/15 text-amber-300 text-xs px-1.5 py-0.5 rounded font-mono tabular-nums">
                  {applications.length}
                </span>
              )}
            </button>
            <button
              onClick={() => handleNavClick('about')}
              className={`hidden xl:inline-flex ${theme.navHoverTextClass} transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === 'about' ? theme.navActiveTabClass : 'border-transparent'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => handleNavClick('admin')}
              className={`flex items-center gap-1 ${theme.navHoverTextClass} transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === 'admin' ? theme.navActiveTabClass : 'border-transparent'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin</span>
            </button>
          </nav>

          {/* Zone 3: Candidate Account Menu + Top-Right Session Timer */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg ${theme.navControlBgClass} border text-xs text-white transition-colors`}
                  aria-expanded={accountDropdownOpen}
                  aria-haspopup="true"
                >
                  <div className="w-6 h-6 rounded-full bg-white/15 text-amber-300 flex items-center justify-center font-semibold text-[11px]">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-white truncate max-w-[120px]">{currentUser.name}</div>
                    <div className="text-[10px] text-amber-300 truncate max-w-[140px]">
                      {currentUser.district}, {currentUser.state}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                </button>

                {accountDropdownOpen && (
                  <div
                    className={`absolute right-0 mt-2 w-72 ${theme.navDropdownClass} border rounded-xl shadow-xl py-2 z-50 text-slate-200`}
                    onMouseLeave={() => setAccountDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-[#1D4B41]">
                      <p className="text-[11px] text-[#9CC2B8]">Active Candidate</p>
                      <p className="text-sm font-bold text-white mt-0.5">{currentUser.name}</p>
                      <p className="text-xs text-[#9CC2B8] truncate">{currentUser.education}</p>
                      <p className="text-[11px] text-[#8BB4A9] truncate mt-0.5">{currentUser.email}</p>
                      {remainingSeconds > 0 && (
                        <div
                          className={`mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono tabular-nums border ${
                            timerUrgency === 'critical'
                              ? 'animate-red-blink bg-red-600 border-red-300 text-white'
                              : timerUrgency === 'warning'
                              ? 'bg-red-600 border-red-400 text-white'
                              : 'bg-[#12372F] border-[#23594D] text-amber-300'
                          }`}
                        >
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>Session expires in {formatSessionCountdown(remainingSeconds)}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-1.5 px-2 flex flex-col gap-1">
                      <button
                        onClick={() => {
                          handleNavClick('dashboard');
                          setAccountDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-[#164238] rounded flex items-center gap-2"
                      >
                        <User className="w-3.5 h-3.5 text-amber-400" />
                        Manage Profile &amp; Skills
                      </button>

                      <button
                        onClick={() => {
                          openAuthPage('signup');
                          setAccountDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-amber-300 hover:bg-[#164238] rounded flex items-center gap-2"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                        Create New Account (Sign Up)
                      </button>

                      <button
                        onClick={() => {
                          openAuthPage('login');
                          setAccountDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-[#164238] rounded flex items-center gap-2"
                      >
                        <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                        Sign In with Another Account
                      </button>

                      <div className="border-t border-[#1D4B41] my-1" />

                      <button
                        onClick={async () => {
                          await logoutUser();
                          setAccountDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-rose-300 hover:bg-rose-950/40 rounded flex items-center gap-2"
                      >
                        <LogOut className="w-3.5 h-3.5 text-rose-400" />
                        Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openAuthPage('login')}
                  className={`flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg transition-colors ${
                    activeView === 'auth'
                      ? 'bg-[#143D34] text-amber-300 font-semibold'
                      : 'text-[#D1E6E0] hover:text-white hover:bg-[#143D34]'
                  }`}
                >
                  <LogIn className="w-4 h-4 text-amber-400" />
                  Sign In
                </button>
                <button
                  onClick={() => openAuthPage('signup')}
                  className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 px-3 py-2 rounded-lg border border-[#23594D] hover:bg-[#143D34] transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Sign Up
                </button>
              </div>
            )}

            <button
              onClick={() => handleNavClick('jobs')}
              className={`btn-sheen px-3.5 py-2 text-xs font-bold ${theme.navCtaClass} rounded-lg transition-colors whitespace-nowrap shadow-sm flex items-center gap-1.5`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              Explore {jobs.length}+ Openings
            </button>

            {/* Top-Right Corner Session Countdown Timer */}
            {renderTimerBadge('navbar-session-timer')}
          </div>

          {/* Mobile Top-Right Corner: Live Session Timer + Hamburger */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            {renderTimerBadge('mobile-session-timer', true)}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#D1E6E0] hover:text-white rounded-lg focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className={`md:hidden border-t ${theme.navbarClass} px-4 pt-3 pb-6 space-y-3`}>
          <div className="flex flex-col space-y-2 text-sm">
            <button
              onClick={() => handleNavClick('home')}
              className={`text-left py-2 px-3 rounded-lg ${activeView === 'home' ? 'bg-[#143D34] text-amber-300 font-semibold' : 'text-[#D1E6E0]'}`}
            >
              Home
            </button>
            <button
              onClick={() => handleNavClick('jobs')}
              className={`text-left py-2 px-3 rounded-lg ${activeView === 'jobs' ? 'bg-[#143D34] text-amber-300 font-semibold' : 'text-[#D1E6E0]'}`}
            >
              Find Jobs &amp; Internships
            </button>
            <button
              onClick={() => handleNavClick('skills')}
              className={`text-left py-2 px-3 rounded-lg ${activeView === 'skills' ? 'bg-[#143D34] text-amber-300 font-semibold' : 'text-[#D1E6E0]'}`}
            >
              Skill Hub (40 Proctored Tests)
            </button>
            <button
              onClick={() => handleNavClick('tools')}
              className={`text-left py-2 px-3 rounded-lg ${activeView === 'tools' ? 'bg-[#143D34] text-amber-300 font-semibold' : 'text-[#D1E6E0]'}`}
            >
              Career Tools (Salary &amp; ATS)
            </button>
            <button
              onClick={() => handleNavClick('dashboard')}
              className={`text-left py-2 px-3 rounded-lg flex items-center justify-between ${
                activeView === 'dashboard' ? 'bg-[#143D34] text-amber-300 font-semibold' : 'text-[#D1E6E0]'
              }`}
            >
              <span>Candidate Dashboard</span>
              {applications.length > 0 && (
                <span className="bg-amber-400/20 text-amber-300 text-xs px-2 py-0.5 rounded font-mono">
                  {applications.length} applied
                </span>
              )}
            </button>
            <button
              onClick={() => handleNavClick('about')}
              className={`text-left py-2 px-3 rounded-lg ${activeView === 'about' ? 'bg-[#143D34] text-amber-300 font-semibold' : 'text-[#D1E6E0]'}`}
            >
              Project Overview
            </button>
            <button
              onClick={() => handleNavClick('admin')}
              className={`text-left py-2 px-3 rounded-lg flex items-center gap-1.5 ${
                activeView === 'admin' ? 'bg-[#143D34] text-amber-300 font-semibold' : 'text-[#D1E6E0]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Controls</span>
            </button>
          </div>

          <div className="pt-3 border-t border-[#1A433A]">
            {currentUser ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-[#9CC2B8] px-3">
                  <span className="truncate">
                    Signed in as {currentUser.name} ({currentUser.district}, {currentUser.state})
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      handleNavClick('dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 text-center py-2 bg-[#12372F] text-xs text-slate-200 rounded-lg"
                  >
                    My Profile
                  </button>
                  <button
                    onClick={() => {
                      openAuthPage('login');
                      setMobileMenuOpen(false);
                    }}
                    className="py-2 px-3 bg-[#12372F] text-xs text-slate-200 rounded-lg"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      openAuthPage('signup');
                      setMobileMenuOpen(false);
                    }}
                    className="py-2 px-3 bg-[#12372F] text-xs text-amber-300 rounded-lg"
                  >
                    Sign Up
                  </button>
                  <button
                    onClick={async () => {
                      await logoutUser();
                      setMobileMenuOpen(false);
                    }}
                    className="py-2 px-3 bg-[#12372F] text-xs text-rose-300 rounded-lg"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    openAuthPage('login');
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2.5 bg-amber-400 text-[#0B2620] font-bold text-xs rounded-lg"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    openAuthPage('signup');
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2.5 bg-[#12372F] text-amber-300 border border-[#23594D] font-bold text-xs rounded-lg"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
