import React, { useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  Layers,
  CalendarCheck,
  TrendingUp,
  AlertCircle,
  Wallet,
  HeartHandshake,
  UtensilsCrossed,
  Landmark,
  ShieldCheck,
  UserPlus,
  Receipt,
  QrCode,
  BookOpen,
  Award,
  Bell,
  ArrowRight,
  StickyNote as NoteIcon,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  GitBranch,
  History,
  Heart,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { DEPT_LABELS, FUND_LABELS, UI_TEXT } from '../i18n';
import { formatNum, formatTaka, todayISO, uid } from '../utils/format';
import type { FundType, RouteKey } from '../types';
import { BrandLogo, StatCard, inputCls, btnPrimary } from '../components/ui/Shared';

const PIE_COLORS = ['#064E3B', '#059669', '#D97706', '#0284C7'];

type DashTab = 'overview' | 'student' | 'academic' | 'teacher' | 'accounts';

export const DashboardPage: React.FC<{ onNavigate: (route: RouteKey) => void }> = ({
  onNavigate,
}) => {
  const { data, updateData, lang } = useMadrasaStore();
  const today = todayISO();
  const [dashTab, setDashTab] = useState<DashTab>('overview');
  const [noteInput, setNoteInput] = useState('');
  const [notePriority, setNotePriority] = useState<'normal' | 'high'>('normal');

  const activeBranch = useMemo(
    () => (data.branches || []).find((b) => b.id === data.activeBranchId) || data.branches?.[0],
    [data.branches, data.activeBranchId]
  );
  const isMainBranch = !activeBranch || activeBranch.id === data.branches?.[0]?.id;

  const metrics = useMemo(() => {
    const activeStudents = data.students.filter((s) => s.status === 'active');
    const residentialCount = activeStudents.filter((s) => s.studentType === 'residential').length;
    const orphanCount = activeStudents.filter((s) => s.category === 'orphan').length;
    const todayAtt = data.attendance.filter((a) => a.date === today);
    const presentCount = todayAtt.filter(
      (a) => a.status === 'present' || a.status === 'late'
    ).length;
    const attPercent =
      todayAtt.length > 0 ? Math.round((presentCount / todayAtt.length) * 100) : 0;

    const totalIncome = data.ledger
      .filter((l) => l.type === 'income')
      .reduce((sum, l) => sum + l.amount, 0);
    const totalExpense = data.ledger
      .filter((l) => l.type === 'expense')
      .reduce((sum, l) => sum + l.amount, 0);
    const totalDues = activeStudents.reduce((sum, s) => sum + (s.monthlyDue || 0), 0);

    const fundBalances: Record<FundType, number> = {
      general: 0,
      zakat: 0,
      lillah: 0,
      orphan: 0,
      mosque: 0,
    };
    data.ledger.forEach((l) => {
      fundBalances[l.fund] += l.type === 'income' ? l.amount : -l.amount;
    });

    const deptBreakdown = data.departments.map((d) => ({
      name: DEPT_LABELS[d.id][lang],
      students: activeStudents.filter((s) => s.departmentId === d.id).length,
    }));

    const fundChartData = (['general', 'zakat', 'lillah', 'orphan', 'mosque'] as FundType[]).map(
      (f) => ({
        name: FUND_LABELS[f][lang].replace(' তহবিল', ''),
        income: data.ledger
          .filter((l) => l.fund === f && l.type === 'income')
          .reduce((s, l) => s + l.amount, 0),
        expense: data.ledger
          .filter((l) => l.fund === f && l.type === 'expense')
          .reduce((s, l) => s + l.amount, 0),
      })
    );

    const duesList = activeStudents
      .filter((s) => s.monthlyDue > 0)
      .sort((a, b) => b.monthlyDue - a.monthlyDue)
      .slice(0, 6);

    const syllabusAvg =
      (data.syllabus || []).length > 0
        ? Math.round(
            data.syllabus.reduce((s, x) => s + x.progress, 0) / data.syllabus.length
          )
        : 0;

    return {
      totalStudents: isMainBranch ? activeStudents.length : activeBranch?.studentsCount || 0,
      totalTeachers: isMainBranch ? data.staff.length : activeBranch?.teachersCount || 0,
      residentialCount,
      orphanCount,
      attPercent,
      presentCount,
      totalToday: todayAtt.length,
      totalIncome: isMainBranch ? totalIncome : activeBranch?.monthlyIncome || 0,
      totalExpense: isMainBranch ? totalExpense : activeBranch?.monthlyExpense || 0,
      totalDues: isMainBranch ? totalDues : activeBranch?.dues || 0,
      fundBalances,
      deptBreakdown,
      fundChartData,
      duesList,
      syllabusAvg,
      pendingLeaves: data.leaveRequests.filter((l) => l.status === 'pending').length,
      pendingPayrolls: data.payrolls.filter((p) => p.status === 'pending').length,
      loanNet: (data.loans || []).reduce(
        (s, l) => s + (l.txnType === 'receive' ? l.amount : -l.amount),
        0
      ),
      pfTotal: (data.providentFund || []).reduce(
        (s, p) =>
          s + (p.type === 'contribution' ? p.staffContribution + p.madrasaContribution : -p.staffContribution),
        0
      ),
    };
  }, [data, today, lang, isMainBranch, activeBranch]);

  const classMap = useMemo(() => {
    const map: Record<string, string> = {};
    data.classes.forEach((c) => {
      map[c.id] = c.nameBn;
    });
    return map;
  }, [data.classes]);

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    updateData((prev) => ({
      ...prev,
      stickyNotes: [
        {
          id: uid('sn'),
          title: noteInput.trim(),
          dueDate: today,
          done: false,
          priority: notePriority,
        },
        ...(prev.stickyNotes || []),
      ],
    }));
    setNoteInput('');
  };

  return (
    <div className="space-y-6">
      {/* Dark-Green Institution Header Banner */}
      <section className="islamic-pattern rounded-2xl p-5 sm:p-7 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <BrandLogo size={54} light />
          <div>
            <p className="text-xs text-amber-300 font-medium mb-0.5 flex flex-wrap items-center gap-2">
              <span>{data.settings.academicYear} · {data.settings.hijriYear}</span>
              {activeBranch && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/15 text-emerald-100 text-[11px]">
                  <GitBranch className="w-3 h-3" /> {activeBranch.nameBn}
                </span>
              )}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold leading-snug text-balance">
              {lang === 'en'
                ? data.settings.nameEn
                : lang === 'ar'
                  ? data.settings.nameAr
                  : data.settings.nameBn}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/85 mt-1">
              {activeBranch ? activeBranch.address : data.settings.addressBn} · মুহতামিম: {data.settings.muhtamimName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('admission')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-emerald-950 text-xs sm:text-sm font-semibold hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" /> নতুন ভর্তি
          </button>
          <button
            type="button"
            onClick={() => onNavigate('fees')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700/80 border border-white/20 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
          >
            <Receipt className="w-4 h-4" /> ফি আদায়
          </button>
          <button
            type="button"
            onClick={() => onNavigate('donate')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs sm:text-sm font-semibold hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Heart className="w-4 h-4" /> অনলাইন দান
          </button>
        </div>
      </section>

      {/* 4+1 Segmented Dashboard Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1">
          {[
            { id: 'overview', label: 'সমন্বিত ড্যাশবোর্ড' },
            { id: 'student', label: 'শিক্ষার্থী' },
            { id: 'academic', label: 'একাডেমিক' },
            { id: 'teacher', label: 'শিক্ষক ও স্টাফ' },
            { id: 'accounts', label: 'হিসাব ও Z-রিপোর্ট' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDashTab(t.id as DashTab)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg cursor-pointer transition-colors ${
                dashTab === t.id
                  ? 'bg-emerald-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onNavigate('accounting_pro')}
            className="text-xs font-semibold text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Z-রিপোর্ট / ট্রায়াল ব্যালেন্স <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('activity_log')}
            className="text-xs font-semibold text-slate-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" /> অ্যাক্টিভিটি লগ
          </button>
        </div>
      </div>

      {/* Specialized Sub-Dashboards */}
      {dashTab === 'student' && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="মোট সক্রিয় শিক্ষার্থী" value={metrics.totalStudents} icon={<Users className="w-5 h-5" />} accent="emerald" onClick={() => onNavigate('students')} />
          <StatCard label="আবাসিক (বোর্ডিং)" value={metrics.residentialCount} icon={<UtensilsCrossed className="w-5 h-5" />} accent="teal" onClick={() => onNavigate('hostel')} />
          <StatCard label="এতিম / লিল্লাহ" value={metrics.orphanCount} icon={<HeartHandshake className="w-5 h-5" />} accent="amber" onClick={() => onNavigate('hostel')} />
          <StatCard label="ছাত্র ডায়েরি এন্ট্রি" value={(data.studentBooks || []).length} icon={<BookOpen className="w-5 h-5" />} accent="sky" onClick={() => onNavigate('student_book')} />
        </section>
      )}

      {dashTab === 'academic' && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="সিলেবাস অগ্রগতি" value={`${formatNum(metrics.syllabusAvg, lang)}%`} icon={<BookOpen className="w-5 h-5" />} accent="emerald" onClick={() => onNavigate('syllabus')} />
          <StatCard label="চলতি পরীক্ষা" value={data.exams.length} icon={<Award className="w-5 h-5" />} accent="amber" onClick={() => onNavigate('exams')} />
          <StatCard label="বোর্ড রেজিস্ট্রেশন" value={(data.boardRegistrations || []).length} icon={<Layers className="w-5 h-5" />} accent="sky" onClick={() => onNavigate('board_reg')} />
          <StatCard label="ফারেগিন / প্রাক্তন ছাত্র" value={(data.alumni || []).length} icon={<Users className="w-5 h-5" />} accent="teal" onClick={() => onNavigate('alumni')} />
        </section>
      )}

      {dashTab === 'teacher' && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="মোট শিক্ষক ও স্টাফ" value={metrics.totalTeachers} icon={<UserCheck className="w-5 h-5" />} accent="emerald" onClick={() => onNavigate('teachers')} />
          <StatCard label="অপেক্ষমান ছুটি আবেদন" value={metrics.pendingLeaves} icon={<CalendarCheck className="w-5 h-5" />} accent="amber" onClick={() => onNavigate('teachers')} />
          <StatCard label="বকেয়া বেতন বিল" value={metrics.pendingPayrolls} icon={<Wallet className="w-5 h-5" />} accent="rose" onClick={() => onNavigate('teachers')} />
          <StatCard label="প্রভিডেন্ট ফান্ড স্থিতি" value={metrics.pfTotal} isTaka icon={<ShieldCheck className="w-5 h-5" />} accent="teal" onClick={() => onNavigate('provident_fund')} />
        </section>
      )}

      {dashTab === 'accounts' && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="মোট আয়" value={metrics.totalIncome} isTaka icon={<TrendingUp className="w-5 h-5" />} accent="emerald" onClick={() => onNavigate('accounts')} />
          <StatCard label="মোট ব্যয়" value={metrics.totalExpense} isTaka icon={<AlertCircle className="w-5 h-5" />} accent="rose" onClick={() => onNavigate('accounts')} />
          <StatCard label="নিট স্থিতি (Z-ব্যালেন্স)" value={metrics.totalIncome - metrics.totalExpense} isTaka icon={<Wallet className="w-5 h-5" />} accent="teal" onClick={() => onNavigate('accounting_pro')} />
          <StatCard label="কর্জ/ঋণ হিসাব স্থিতি" value={metrics.loanNet} isTaka icon={<Landmark className="w-5 h-5" />} accent="amber" onClick={() => onNavigate('loans')} />
        </section>
      )}

      {/* Primary KPI Row (always visible on Overview) */}
      {dashTab === 'overview' && (
        <>
          <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
            <StatCard
              label={UI_TEXT.totalStudents[lang]}
              value={metrics.totalStudents}
              sublabel={isMainBranch ? `আবাসিক: ${formatNum(metrics.residentialCount, lang)} · এতিম: ${formatNum(metrics.orphanCount, lang)}` : 'শাখা ভিত্তিক'}
              icon={<Users className="w-5 h-5" />}
              accent="emerald"
              onClick={() => onNavigate('students')}
            />
            <StatCard
              label={UI_TEXT.totalTeachers[lang]}
              value={metrics.totalTeachers}
              sublabel={`সক্রিয়: ${formatNum(data.staff.filter((s) => s.status === 'active').length, lang)} জন`}
              icon={<UserCheck className="w-5 h-5" />}
              accent="teal"
              onClick={() => onNavigate('teachers')}
            />
            <StatCard
              label={UI_TEXT.totalClasses[lang]}
              value={data.classes.length}
              sublabel={`${formatNum(data.departments.length, lang)} টি বিভাগ`}
              icon={<Layers className="w-5 h-5" />}
              accent="sky"
              onClick={() => onNavigate('departments')}
            />
            <StatCard
              label={UI_TEXT.todayAttendance[lang]}
              value={`${formatNum(metrics.attPercent, lang)}%`}
              sublabel={`উপস্থিত ${formatNum(metrics.presentCount, lang)} / ${formatNum(metrics.totalToday, lang)}`}
              icon={<CalendarCheck className="w-5 h-5" />}
              accent="emerald"
              onClick={() => onNavigate('attendance')}
            />
            <StatCard
              label={UI_TEXT.monthlyIncome[lang]}
              value={metrics.totalIncome}
              sublabel={`ব্যয়: ${formatTaka(metrics.totalExpense, lang)}`}
              icon={<TrendingUp className="w-5 h-5" />}
              accent="emerald"
              isTaka
              onClick={() => onNavigate('accounts')}
            />
            <StatCard
              label={UI_TEXT.totalDues[lang]}
              value={metrics.totalDues}
              sublabel={`${formatNum(metrics.duesList.length, lang)} জন বকেয়া`}
              icon={<AlertCircle className="w-5 h-5" />}
              accent="rose"
              isTaka
              onClick={() => onNavigate('fees')}
            />
          </section>

          {/* Fund Balance Row */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-800">তহবিল ভিত্তিক বর্তমান স্থিতি</h2>
              <button
                type="button"
                onClick={() => onNavigate('accounts')}
                className="text-xs font-semibold text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                বিস্তারিত লেজার <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              <StatCard label={FUND_LABELS.general[lang]} value={metrics.fundBalances.general} icon={<Wallet className="w-5 h-5" />} accent="emerald" isTaka onClick={() => onNavigate('accounts')} />
              <StatCard label={FUND_LABELS.zakat[lang]} value={metrics.fundBalances.zakat} icon={<ShieldCheck className="w-5 h-5" />} accent="amber" isTaka onClick={() => onNavigate('accounts')} />
              <StatCard label={FUND_LABELS.lillah[lang]} value={metrics.fundBalances.lillah} icon={<UtensilsCrossed className="w-5 h-5" />} accent="teal" isTaka onClick={() => onNavigate('hostel')} />
              <StatCard label={FUND_LABELS.orphan[lang]} value={metrics.fundBalances.orphan} icon={<HeartHandshake className="w-5 h-5" />} accent="sky" isTaka onClick={() => onNavigate('hostel')} />
              <StatCard label={FUND_LABELS.mosque[lang]} value={metrics.fundBalances.mosque} icon={<Landmark className="w-5 h-5" />} accent="slate" isTaka onClick={() => onNavigate('mosque')} />
            </div>
          </section>
        </>
      )}

      {/* Charts Row */}
      <section className="grid lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">ফান্ড অনুযায়ী আয় বনাম ব্যয়</h3>
            <span className="text-xs text-slate-500">চলতি শিক্ষাবর্ষ</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.fundChartData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  formatter={(value) => formatTaka(Number(value), lang)}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="income" name="আয়" fill="#065F46" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="ব্যয়" fill="#D97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col">
          <h3 className="text-sm font-bold text-slate-900 mb-3">বিভাগভিত্তিক শিক্ষার্থী</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.deptBreakdown}
                  dataKey="students"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={3}
                >
                  {metrics.deptBreakdown.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${formatNum(Number(v), lang)} জন`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            {metrics.deptBreakdown.map((d, idx) => (
              <div key={d.name} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-slate-600 truncate">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                  {d.name}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">{formatNum(d.students, lang)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Row: Sticky Notes Reminders + Dues List + Notices + Quick Actions */}
      <section className="grid lg:grid-cols-12 gap-4 items-stretch">
        {/* Sticky Notes / Reminder Tasks */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <NoteIcon className="w-4 h-4 text-amber-600" />
              রিমাইন্ডার ও জরুরি নোট
            </h3>
            <span className="text-[11px] text-slate-400">
              {formatNum((data.stickyNotes || []).filter((n) => !n.done).length, lang)} বাকি
            </span>
          </div>
          <form onSubmit={addNote} className="flex gap-1.5 mb-3">
            <input
              className={`${inputCls} text-xs py-1.5`}
              placeholder="নতুন রিমাইন্ডার লিখুন..."
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
            />
            <select
              className={`${inputCls} w-auto text-xs py-1.5 px-2`}
              value={notePriority}
              onChange={(e) => setNotePriority(e.target.value as 'normal' | 'high')}
            >
              <option value="normal">সাধারণ</option>
              <option value="high">জরুরি</option>
            </select>
            <button type="submit" className={`${btnPrimary} px-2.5 py-1.5`}>
              <Plus className="w-4 h-4" />
            </button>
          </form>
          <div className="space-y-2 flex-1 max-h-56 overflow-y-auto pr-1">
            {(data.stickyNotes || []).map((n) => (
              <div
                key={n.id}
                className={`p-2.5 rounded-lg border text-xs flex items-start justify-between gap-2 ${
                  n.done
                    ? 'bg-slate-50 border-slate-100 text-slate-400 line-through'
                    : n.priority === 'high'
                      ? 'bg-amber-50/70 border-amber-200 text-slate-900'
                      : 'bg-emerald-50/40 border-emerald-100 text-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    updateData((p) => ({
                      ...p,
                      stickyNotes: (p.stickyNotes || []).map((x) =>
                        x.id === n.id ? { ...x, done: !x.done } : x
                      ),
                    }))
                  }
                  className="flex items-start gap-2 text-left flex-1 cursor-pointer"
                >
                  {n.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span>
                    <span className="font-medium block">{n.title}</span>
                    <span className="text-[10px] text-slate-400 tabular-nums">{n.dueDate}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateData((p) => ({
                      ...p,
                      stickyNotes: (p.stickyNotes || []).filter((x) => x.id !== n.id),
                    }))
                  }
                  className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                  aria-label="Delete note"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Dues List */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">{UI_TEXT.duesList[lang]}</h3>
            <button type="button" onClick={() => onNavigate('fees')} className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer">
              সব দেখুন
            </button>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 text-left">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 pr-2">শিক্ষার্থী</th>
                  <th className="py-2 pr-2">জামাত</th>
                  <th className="py-2 text-right">বকেয়া</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.duesList.map((stu, idx) => (
                  <tr key={stu.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-2 text-xs text-slate-400 tabular-nums">{formatNum(idx + 1, lang)}</td>
                    <td className="py-2.5 pr-2">
                      <p className="font-medium text-slate-900 text-xs sm:text-sm truncate max-w-[140px]">{stu.nameBn}</p>
                      <p className="text-[11px] text-slate-400">রোল: {stu.roll}</p>
                    </td>
                    <td className="py-2.5 pr-2 text-xs text-slate-600 truncate max-w-[110px]">{classMap[stu.classId] || '-'}</td>
                    <td className="py-2.5 text-right font-bold text-rose-700 tabular-nums text-xs sm:text-sm whitespace-nowrap">
                      {formatTaka(stu.monthlyDue, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pt-3 mt-2 border-t border-slate-200 flex items-center justify-between text-xs font-bold">
            <span className="text-slate-600">সর্বমোট বকেয়া</span>
            <span className="text-rose-700 tabular-nums">{formatTaka(metrics.totalDues, lang)}</span>
          </div>
        </div>

        {/* Notices + Quick Actions */}
        <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-emerald-700" />
              {UI_TEXT.recentNotices[lang]}
            </h3>
            <button type="button" onClick={() => onNavigate('notices')} className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer">
              সব
            </button>
          </div>
          <div className="space-y-2.5 mb-4">
            {data.notices.slice(0, 2).map((nt) => (
              <div key={nt.id} className="pb-2.5 border-b border-slate-100 last:border-0 last:pb-0">
                <p className="text-[11px] text-slate-400 tabular-nums">{nt.date}</p>
                <p className="text-xs font-semibold text-slate-900 leading-snug">{nt.title}</p>
              </div>
            ))}
          </div>
          <div className="mt-auto grid grid-cols-1 gap-1.5 pt-3 border-t border-slate-100">
            {[
              { label: 'ভর্তি লটারি ও পরীক্ষা', route: 'admission_exam' as RouteKey, icon: <QrCode className="w-3.5 h-3.5 text-emerald-700" /> },
              { label: 'রেজিস্টার বই প্রিন্ট', route: 'registers' as RouteKey, icon: <BookOpen className="w-3.5 h-3.5 text-emerald-700" /> },
              { label: 'মাদ্রাসা ওয়েবসাইট ভিউ', route: 'public_site' as RouteKey, icon: <Landmark className="w-3.5 h-3.5 text-emerald-700" /> },
            ].map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {item.icon}
                  {item.label}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
