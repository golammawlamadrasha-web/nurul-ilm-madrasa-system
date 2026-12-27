import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Layers,
  UserPlus,
  Users,
  UserCheck,
  QrCode,
  Receipt,
  Wallet,
  Award,
  CalendarClock,
  BookOpen,
  BedDouble,
  Library,
  Bus,
  HeartPulse,
  Bell,
  UserCircle,
  GraduationCap,
  FileBadge,
  ArrowUpRight,
  CalendarDays,
  NotebookPen,
  FileQuestion,
  Package,
  Landmark,
  PiggyBank,
  BarChart3,
  Settings,
  Menu,
  X,
  Search,
  LogOut,
  Cloud,
  CloudOff,
  Shuffle,
  BookMarked,
  FileSpreadsheet,
  ListChecks,
  HeartHandshake,
  Globe,
  HandCoins,
  Calculator,
  Briefcase,
  Coins,
  Users2,
  CalendarX,
  ClipboardList,
  History,
  GitBranch,
} from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { NAV_LABELS, ROLE_LABELS, UI_TEXT } from '../i18n';
import type { Language, RouteKey } from '../types';
import { BrandLogo } from './ui/Shared';

interface NavGroup {
  label: string;
  items: { key: RouteKey; icon: React.ReactNode }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'মূল প্যানেল',
    items: [
      { key: 'dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { key: 'parent_portal', icon: <UserCircle className="w-4 h-4" /> },
      { key: 'teacher_portal', icon: <GraduationCap className="w-4 h-4" /> },
      { key: 'public_site', icon: <Globe className="w-4 h-4" /> },
      { key: 'donate', icon: <HandCoins className="w-4 h-4" /> },
    ],
  },
  {
    label: 'শিক্ষার্থী ও একাডেমিক',
    items: [
      { key: 'departments', icon: <Layers className="w-4 h-4" /> },
      { key: 'admission', icon: <UserPlus className="w-4 h-4" /> },
      { key: 'admission_exam', icon: <Shuffle className="w-4 h-4" /> },
      { key: 'students', icon: <Users className="w-4 h-4" /> },
      { key: 'student_book', icon: <BookMarked className="w-4 h-4" /> },
      { key: 'teachers', icon: <UserCheck className="w-4 h-4" /> },
      { key: 'attendance', icon: <QrCode className="w-4 h-4" /> },
      { key: 'holidays', icon: <CalendarX className="w-4 h-4" /> },
      { key: 'hifz', icon: <BookOpen className="w-4 h-4" /> },
      { key: 'syllabus', icon: <ListChecks className="w-4 h-4" /> },
      { key: 'akhlaq', icon: <HeartHandshake className="w-4 h-4" /> },
      { key: 'routine', icon: <CalendarClock className="w-4 h-4" /> },
      { key: 'lessons', icon: <NotebookPen className="w-4 h-4" /> },
      { key: 'exams', icon: <Award className="w-4 h-4" /> },
      { key: 'board_reg', icon: <ClipboardList className="w-4 h-4" /> },
      { key: 'questions', icon: <FileQuestion className="w-4 h-4" /> },
      { key: 'promotion', icon: <ArrowUpRight className="w-4 h-4" /> },
      { key: 'certificates', icon: <FileBadge className="w-4 h-4" /> },
      { key: 'alumni', icon: <Users2 className="w-4 h-4" /> },
    ],
  },
  {
    label: 'ফি ও হিসাবরক্ষণ',
    items: [
      { key: 'fees', icon: <Receipt className="w-4 h-4" /> },
      { key: 'accounts', icon: <Wallet className="w-4 h-4" /> },
      { key: 'accounting_pro', icon: <Calculator className="w-4 h-4" /> },
      { key: 'loans', icon: <Coins className="w-4 h-4" /> },
      { key: 'provident_fund', icon: <Briefcase className="w-4 h-4" /> },
      { key: 'coaching', icon: <GraduationCap className="w-4 h-4" /> },
      { key: 'mosque', icon: <Landmark className="w-4 h-4" /> },
      { key: 'savings', icon: <PiggyBank className="w-4 h-4" /> },
    ],
  },
  {
    label: 'আবাসিক ও সেবা',
    items: [
      { key: 'hostel', icon: <BedDouble className="w-4 h-4" /> },
      { key: 'library', icon: <Library className="w-4 h-4" /> },
      { key: 'transport', icon: <Bus className="w-4 h-4" /> },
      { key: 'health', icon: <HeartPulse className="w-4 h-4" /> },
      { key: 'inventory', icon: <Package className="w-4 h-4" /> },
    ],
  },
  {
    label: 'রেজিস্টার, যোগাযোগ ও প্রশাসন',
    items: [
      { key: 'registers', icon: <FileSpreadsheet className="w-4 h-4" /> },
      { key: 'notices', icon: <Bell className="w-4 h-4" /> },
      { key: 'events', icon: <CalendarDays className="w-4 h-4" /> },
      { key: 'reports', icon: <BarChart3 className="w-4 h-4" /> },
      { key: 'activity_log', icon: <History className="w-4 h-4" /> },
      { key: 'settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
];

export const Layout: React.FC<{
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  children: React.ReactNode;
}> = ({ activeRoute, onNavigate, children }) => {
  const { data, lang, setLang, user, logout, cloudStatus, setActiveBranch } = useMadrasaStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');

  const filteredGroups = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    if (!q) return NAV_GROUPS;
    return NAV_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((item) => {
        const labels = NAV_LABELS[item.key];
        return (
          labels.bn.toLowerCase().includes(q) ||
          labels.en.toLowerCase().includes(q) ||
          labels.ar.toLowerCase().includes(q) ||
          item.key.includes(q)
        );
      }),
    })).filter((g) => g.items.length > 0);
  }, [navSearch]);

  const handleSelect = (key: RouteKey) => {
    onNavigate(key);
    setSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#064E3B] text-white w-64 select-none">
      {/* Brand header */}
      <div className="px-4 py-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
        >
          <BrandLogo size={36} light />
          <div className="min-w-0">
            <p className="text-base font-bold leading-tight truncate">
              {UI_TEXT.appBrand[lang]}
            </p>
            <p className="text-[11px] text-emerald-200/90 truncate">
              {UI_TEXT.appSub[lang]}
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-emerald-200 hover:bg-white/10 cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick menu search */}
      <div className="px-3 pt-3 pb-2 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-emerald-300 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder={lang === 'bn' ? 'মেনু খুঁজুন...' : lang === 'ar' ? 'بحث...' : 'Filter menu...'}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-white/10 text-white placeholder:text-emerald-200/70 border border-white/10 focus:outline-none focus:bg-white/15"
          />
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 pb-4 space-y-4">
        {filteredGroups.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-emerald-300/80">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = activeRoute === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelect(item.key)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white text-emerald-950 font-semibold shadow-xs'
                        : 'text-emerald-50/90 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className={isActive ? 'text-emerald-800' : 'text-emerald-300'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{NAV_LABELS[item.key][lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom account */}
      <div className="p-3 border-t border-white/10 shrink-0">
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[11px] text-emerald-200/80 truncate">
              {user ? ROLE_LABELS[user.role][lang] : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            title={UI_TEXT.logout[lang]}
            className="p-1.5 rounded-lg text-emerald-200 hover:bg-white/10 hover:text-white shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F3F6F4]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen shrink-0 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900 truncate whitespace-nowrap">
                {NAV_LABELS[activeRoute][lang]}
              </span>
              <span className="hidden md:inline text-slate-300">·</span>
              <span className="hidden md:inline text-xs text-slate-500 truncate max-w-[280px]">
                {lang === 'en' ? data.settings.nameEn : lang === 'ar' ? data.settings.nameAr : data.settings.nameBn}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Branch switcher */}
            {(data.branches || []).length > 0 && (
              <div className="hidden xl:flex items-center gap-1.5 px-2 py-1 rounded-lg border border-slate-200 bg-slate-50">
                <GitBranch className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <select
                  aria-label="শাখা নির্বাচন"
                  value={data.activeBranchId || data.branches[0]?.id}
                  onChange={(e) => setActiveBranch(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer max-w-[160px] truncate"
                >
                  {data.branches.map((br) => (
                    <option key={br.id} value={br.id}>
                      {lang === 'en' ? br.nameEn : br.nameBn}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Language switcher */}
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 shrink-0">
              {(['bn', 'en', 'ar'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === code
                      ? 'bg-white text-emerald-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {code === 'bn' ? 'বাংলা' : code === 'en' ? 'EN' : 'عربي'}
                </button>
              ))}
            </div>

            {/* Cloud / Local status button */}
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {cloudStatus === 'connected' || cloudStatus === 'syncing' ? (
                <Cloud className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <CloudOff className="w-3.5 h-3.5 text-slate-400" />
              )}
              {cloudStatus === 'connected'
                ? UI_TEXT.cloudMode[lang]
                : UI_TEXT.localMode[lang]}
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
