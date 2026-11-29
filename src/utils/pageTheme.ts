import type { AppView } from '../context/JobContext';

export interface PageThemeConfig {
  id: AppView;
  themeName: string;
  canvasClass: string;
  navbarClass: string;
  navControlBgClass: string;
  navDropdownClass: string;
  navDropdownHoverClass: string;
  navActiveTabClass: string;
  navHoverTextClass: string;
  navCtaClass: string;
  footerClass: string;
  footerBorderClass: string;
  heroGradientClass: string;
  heroBorderClass: string;
  progressBarClass: string;
}

export const PAGE_THEMES: Record<AppView, PageThemeConfig> = {
  home: {
    id: 'home',
    themeName: 'Forest Emerald',
    canvasClass: 'bg-[#F6F8F7]',
    navbarClass: 'bg-[#0B2620] border-[#1A433A]',
    navControlBgClass: 'bg-[#12372F] hover:bg-[#17463C] border-[#23594D]',
    navDropdownClass: 'bg-[#0E2F28] border-[#23594D]',
    navDropdownHoverClass: 'hover:bg-[#164238]',
    navActiveTabClass: 'text-amber-400 font-semibold border-amber-400',
    navHoverTextClass: 'hover:text-amber-300',
    navCtaClass: 'bg-amber-400 hover:bg-amber-300 text-[#0B2620]',
    footerClass: 'bg-[#0B2620] border-[#1A433A] text-[#CBE3DC]',
    footerBorderClass: 'border-[#1A433A]',
    heroGradientClass: 'bg-gradient-to-b from-[#0B2620] via-[#10352D] to-[#144238]',
    heroBorderClass: 'border-[#1D4E43]',
    progressBarClass: 'from-amber-400 via-emerald-400 to-amber-300',
  },
  jobs: {
    id: 'jobs',
    themeName: 'Maritime Cobalt',
    canvasClass: 'bg-[#F3F7FB]',
    navbarClass: 'bg-[#0F1E3A] border-[#1E3A63]',
    navControlBgClass: 'bg-[#172D54] hover:bg-[#1E3A6A] border-[#2A4D87]',
    navDropdownClass: 'bg-[#132647] border-[#2A4D87]',
    navDropdownHoverClass: 'hover:bg-[#1C3663]',
    navActiveTabClass: 'text-sky-300 font-semibold border-sky-400',
    navHoverTextClass: 'hover:text-sky-300',
    navCtaClass: 'bg-sky-400 hover:bg-sky-300 text-[#0A162B]',
    footerClass: 'bg-[#0F1E3A] border-[#1E3A63] text-[#CBD9EC]',
    footerBorderClass: 'border-[#1E3A63]',
    heroGradientClass: 'bg-gradient-to-br from-[#0F1E3A] via-[#162C54] to-[#1D3B6E]',
    heroBorderClass: 'border-[#274B87]',
    progressBarClass: 'from-sky-400 via-blue-500 to-cyan-300',
  },
  skills: {
    id: 'skills',
    themeName: 'Deep Cyan Teal',
    canvasClass: 'bg-[#F2F8F8]',
    navbarClass: 'bg-[#07333A] border-[#114B54]',
    navControlBgClass: 'bg-[#0C444D] hover:bg-[#115762] border-[#1B6B78]',
    navDropdownClass: 'bg-[#0A3C44] border-[#1B6B78]',
    navDropdownHoverClass: 'hover:bg-[#11505A]',
    navActiveTabClass: 'text-teal-300 font-semibold border-teal-400',
    navHoverTextClass: 'hover:text-teal-300',
    navCtaClass: 'bg-teal-400 hover:bg-teal-300 text-[#06262B]',
    footerClass: 'bg-[#07333A] border-[#114B54] text-[#C5E4E7]',
    footerBorderClass: 'border-[#114B54]',
    heroGradientClass: 'bg-gradient-to-br from-[#07333A] via-[#0B4650] to-[#0E5965]',
    heroBorderClass: 'border-[#176572]',
    progressBarClass: 'from-teal-300 via-cyan-400 to-emerald-400',
  },
  tools: {
    id: 'tools',
    themeName: 'Espresso Copper',
    canvasClass: 'bg-[#FAF6F2]',
    navbarClass: 'bg-[#261812] border-[#422B21]',
    navControlBgClass: 'bg-[#36221A] hover:bg-[#472D22] border-[#593A2C]',
    navDropdownClass: 'bg-[#2F1E17] border-[#593A2C]',
    navDropdownHoverClass: 'hover:bg-[#422B21]',
    navActiveTabClass: 'text-amber-300 font-semibold border-amber-400',
    navHoverTextClass: 'hover:text-amber-300',
    navCtaClass: 'bg-amber-400 hover:bg-amber-300 text-[#261812]',
    footerClass: 'bg-[#261812] border-[#422B21] text-[#E6D7CE]',
    footerBorderClass: 'border-[#422B21]',
    heroGradientClass: 'bg-gradient-to-br from-[#261812] via-[#3A241B] to-[#4D3023]',
    heroBorderClass: 'border-[#593A2C]',
    progressBarClass: 'from-amber-400 via-orange-400 to-amber-300',
  },
  dashboard: {
    id: 'dashboard',
    themeName: 'Midnight Indigo',
    canvasClass: 'bg-[#F5F6FB]',
    navbarClass: 'bg-[#191847] border-[#2E2D6B]',
    navControlBgClass: 'bg-[#23225E] hover:bg-[#2C2B73] border-[#3B3A8F]',
    navDropdownClass: 'bg-[#1E1D54] border-[#3B3A8F]',
    navDropdownHoverClass: 'hover:bg-[#2A296E]',
    navActiveTabClass: 'text-indigo-200 font-semibold border-indigo-300',
    navHoverTextClass: 'hover:text-indigo-200',
    navCtaClass: 'bg-indigo-300 hover:bg-indigo-200 text-[#121133]',
    footerClass: 'bg-[#191847] border-[#2E2D6B] text-[#D3D4F0]',
    footerBorderClass: 'border-[#2E2D6B]',
    heroGradientClass: 'bg-gradient-to-br from-[#191847] via-[#252366] to-[#312E81]',
    heroBorderClass: 'border-[#3D3B94]',
    progressBarClass: 'from-indigo-400 via-sky-400 to-violet-400',
  },
  about: {
    id: 'about',
    themeName: 'Olive Bronze',
    canvasClass: 'bg-[#F6F7F4]',
    navbarClass: 'bg-[#1C2A1A] border-[#2E432B]',
    navControlBgClass: 'bg-[#273B24] hover:bg-[#314A2E] border-[#3E5C3A]',
    navDropdownClass: 'bg-[#21331F] border-[#3E5C3A]',
    navDropdownHoverClass: 'hover:bg-[#2E452B]',
    navActiveTabClass: 'text-lime-300 font-semibold border-lime-400',
    navHoverTextClass: 'hover:text-lime-300',
    navCtaClass: 'bg-lime-400 hover:bg-lime-300 text-[#142012]',
    footerClass: 'bg-[#1C2A1A] border-[#2E432B] text-[#D4E2D1]',
    footerBorderClass: 'border-[#2E432B]',
    heroGradientClass: 'bg-gradient-to-br from-[#1C2A1A] via-[#263B23] to-[#2F4A2B]',
    heroBorderClass: 'border-[#3B5936]',
    progressBarClass: 'from-lime-400 via-emerald-400 to-amber-300',
  },
  admin: {
    id: 'admin',
    themeName: 'Titanium Crimson',
    canvasClass: 'bg-[#F7F5F7]',
    navbarClass: 'bg-[#261322] border-[#44223C]',
    navControlBgClass: 'bg-[#361B30] hover:bg-[#472440] border-[#5B3052]',
    navDropdownClass: 'bg-[#2E1729] border-[#5B3052]',
    navDropdownHoverClass: 'hover:bg-[#42213B]',
    navActiveTabClass: 'text-rose-300 font-semibold border-rose-400',
    navHoverTextClass: 'hover:text-rose-300',
    navCtaClass: 'bg-rose-400 hover:bg-rose-300 text-[#260D1A]',
    footerClass: 'bg-[#261322] border-[#44223C] text-[#E6D3E1]',
    footerBorderClass: 'border-[#44223C]',
    heroGradientClass: 'bg-gradient-to-br from-[#261322] via-[#381B31] to-[#4A223F]',
    heroBorderClass: 'border-[#5C2D4F]',
    progressBarClass: 'from-rose-400 via-amber-400 to-rose-300',
  },
  auth: {
    id: 'auth',
    themeName: 'Forest Emerald',
    canvasClass: 'bg-[#F6F8F7]',
    navbarClass: 'bg-[#0B2620] border-[#1A433A]',
    navControlBgClass: 'bg-[#12372F] hover:bg-[#17463C] border-[#23594D]',
    navDropdownClass: 'bg-[#0E2F28] border-[#23594D]',
    navDropdownHoverClass: 'hover:bg-[#164238]',
    navActiveTabClass: 'text-amber-400 font-semibold border-amber-400',
    navHoverTextClass: 'hover:text-amber-300',
    navCtaClass: 'bg-amber-400 hover:bg-amber-300 text-[#0B2620]',
    footerClass: 'bg-[#0B2620] border-[#1A433A] text-[#CBE3DC]',
    footerBorderClass: 'border-[#1A433A]',
    heroGradientClass: 'bg-gradient-to-br from-[#0B2620] via-[#10352D] to-[#144238]',
    heroBorderClass: 'border-[#1D4E43]',
    progressBarClass: 'from-amber-400 via-emerald-400 to-amber-300',
  },
  'skill-test': {
    id: 'skill-test',
    themeName: 'Proctor Slate',
    canvasClass: 'bg-[#F1F5F9]',
    navbarClass: 'bg-[#0F172A] border-[#1E293B]',
    navControlBgClass: 'bg-[#1E293B] hover:bg-[#334155] border-[#334155]',
    navDropdownClass: 'bg-[#1E293B] border-[#334155]',
    navDropdownHoverClass: 'hover:bg-[#334155]',
    navActiveTabClass: 'text-amber-400 font-semibold border-amber-400',
    navHoverTextClass: 'hover:text-amber-300',
    navCtaClass: 'bg-amber-400 hover:bg-amber-300 text-[#0F172A]',
    footerClass: 'bg-[#0F172A] border-[#1E293B] text-slate-300',
    footerBorderClass: 'border-[#1E293B]',
    heroGradientClass: 'bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155]',
    heroBorderClass: 'border-[#334155]',
    progressBarClass: 'from-amber-400 via-sky-400 to-emerald-400',
  },
};

export function getPageTheme(view: AppView): PageThemeConfig {
  return PAGE_THEMES[view] || PAGE_THEMES.home;
}
