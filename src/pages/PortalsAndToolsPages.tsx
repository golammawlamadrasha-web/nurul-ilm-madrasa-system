import React, { useState } from 'react';
import { Printer, ArrowRight, CheckCircle2, BookOpen, CalendarCheck, Award, Wallet } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { DEPT_LABELS, FUND_LABELS } from '../i18n';
import { calculateGrade, formatNum, formatTaka, todayISO, uid, printPage } from '../utils/format';
import type { FundType, IssuedCertificate, RouteKey } from '../types';
import {
  PageHeader,
  BrandLogo,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
  StatCard,
} from '../components/ui/Shared';

// 1. Parent Portal
export const ParentPortalPage: React.FC = () => {
  const { data, lang } = useMadrasaStore();
  const [selectedStuId, setSelectedStuId] = useState(data.students[0]?.id || '');
  const stu = data.students.find((s) => s.id === selectedStuId) || data.students[0];
  if (!stu) return <p className="text-sm text-slate-500">কোনো শিক্ষার্থী নেই।</p>;

  const cls = data.classes.find((c) => c.id === stu.classId);
  const attList = data.attendance.filter((a) => a.studentId === stu.id);
  const pres = attList.filter((a) => a.status === 'present' || a.status === 'late').length;
  const attPct = attList.length > 0 ? Math.round((pres / attList.length) * 100) : 100;
  const hifz = data.hifzLogs.filter((h) => h.studentId === stu.id);
  const marks = data.examMarks.filter((m) => m.studentId === stu.id);
  const payments = data.feePayments.filter((p) => p.studentId === stu.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="অভিভাবক পোর্টাল"
        subtitle="সন্তানের হাজিরা, হিফজ সবক, পরীক্ষার ফলাফল ও বেতন/বকেয়া এক নজরে"
        actions={
          <select
            className={`${inputCls} w-auto`}
            value={stu.id}
            onChange={(e) => setSelectedStuId(e.target.value)}
          >
            {data.students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameBn} (রোল: {s.roll})
              </option>
            ))}
          </select>
        }
      />

      <div className="islamic-pattern text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-amber-300">অভিভাবক: {stu.guardianName} · {stu.guardianPhone}</p>
          <h2 className="text-2xl font-bold mt-1">{stu.nameBn}</h2>
          <p className="text-sm text-emerald-100 mt-0.5">
            {DEPT_LABELS[stu.departmentId][lang]} · {cls?.nameBn} · রোল: {stu.roll}
          </p>
        </div>
        <div className="bg-white/15 rounded-xl px-4 py-3 text-right">
          <p className="text-xs text-emerald-100">বর্তমান বকেয়া</p>
          <p className="text-xl font-bold tabular-nums">
            {stu.monthlyDue > 0 ? formatTaka(stu.monthlyDue, lang) : 'পরিশোধিত'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="হাজিরার হার" value={`${formatNum(attPct, lang)}%`} icon={<CalendarCheck className="w-5 h-5" />} accent="emerald" />
        <StatCard label="হিফজ অগ্রগতি" value={hifz[0] ? `পারা ${formatNum(hifz[0].para, lang)}` : 'কিতাব/নূরানী'} icon={<BookOpen className="w-5 h-5" />} accent="amber" />
        <StatCard label="মোট ফি পরিশোধ" value={payments.reduce((s, p) => s + p.amount, 0)} isTaka icon={<Wallet className="w-5 h-5" />} accent="teal" />
        <StatCard label="পরীক্ষার নম্বর এন্ট্রি" value={marks.length} icon={<Award className="w-5 h-5" />} accent="sky" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">সাম্প্রতিক হিফজ / ফলাফল</h3>
          {hifz.length > 0 ? (
            <div className="space-y-2.5 text-xs">
              {hifz.slice(0, 3).map((h) => (
                <div key={h.id} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <p className="font-bold text-emerald-900">{h.date} · পারা {h.para} · পৃ. {h.page} · {h.tajweedGrade}</p>
                  <p className="text-slate-600 mt-0.5">সবক: {h.sabak} | সবকী: {h.saatSabak}</p>
                  <p className="text-slate-500 mt-0.5">{h.remarks}</p>
                </div>
              ))}
            </div>
          ) : marks.length > 0 ? (
            <div className="space-y-2 text-xs">
              {marks.map((m) => (
                <div key={m.id} className="flex justify-between py-2 border-b border-slate-100">
                  <span>{m.subject}</span>
                  <strong className="tabular-nums">{m.marks}/{m.fullMarks} ({calculateGrade((m.marks / m.fullMarks) * 100).grade})</strong>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">এখনো কোনো রেকর্ড যুক্ত হয়নি।</p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">মাদ্রাসার সাম্প্রতিক নোটিশ</h3>
          <div className="space-y-3">
            {data.notices.slice(0, 3).map((n) => (
              <div key={n.id} className="pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                <p className="text-xs text-slate-400">{n.date}</p>
                <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. Teacher Portal
export const TeacherPortalPage: React.FC<{ onNavigate: (r: RouteKey) => void }> = ({ onNavigate }) => {
  const { data, updateData } = useMadrasaStore();
  const [selectedTeacherId, setSelectedTeacherId] = useState(data.staff[1]?.id || data.staff[0]?.id || '');
  const [leaveReason, setLeaveReason] = useState('');
  const [sent, setSent] = useState(false);

  const teacher = data.staff.find((s) => s.id === selectedTeacherId) || data.staff[0];
  const myRoutine = data.routines.filter((r) => r.teacherId === teacher?.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="শিক্ষক / উস্তাদ পোর্টাল"
        subtitle="দায়িত্বপ্রাপ্ত জামাত, দৈনিক ক্লাস রুটিন, দ্রুত এন্ট্রি ও ছুটির আবেদন"
        actions={
          <select className={`${inputCls} w-auto`} value={selectedTeacherId} onChange={(e) => setSelectedTeacherId(e.target.value)}>
            {data.staff.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}
          </select>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'হাজিরা নিন', route: 'attendance' as RouteKey },
          { label: 'হিফজ সবক এন্ট্রি', route: 'hifz' as RouteKey },
          { label: 'দৈনিক পাঠ ডায়েরি', route: 'lessons' as RouteKey },
          { label: 'পরীক্ষার নম্বর এন্ট্রি', route: 'exams' as RouteKey },
        ].map((q) => (
          <button
            key={q.route}
            type="button"
            onClick={() => onNavigate(q.route)}
            className="bg-white border border-slate-200 hover:border-emerald-500 rounded-xl p-4 text-left flex items-center justify-between font-bold text-sm text-emerald-950 cursor-pointer"
          >
            <span>{q.label}</span>
            <ArrowRight className="w-4 h-4 text-emerald-700" />
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">আমার ক্লাস রুটিন ({teacher?.nameBn})</h3>
          <div className="divide-y divide-slate-100">
            {myRoutine.map((r) => {
              const cls = data.classes.find((c) => c.id === r.classId);
              return (
                <div key={r.id} className="py-2.5 text-xs flex justify-between">
                  <div>
                    <p className="font-bold text-slate-900">{r.subject} — {cls?.nameBn}</p>
                    <p className="text-slate-500">{r.day.toUpperCase()} · {r.timeRange} · {r.room}</p>
                  </div>
                </div>
              );
            })}
            {myRoutine.length === 0 && <p className="text-xs text-slate-400">কোনো ক্লাস নির্ধারিত নেই</p>}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">ছুটির আবেদন পাঠান</h3>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!leaveReason.trim() || !teacher) return;
            updateData((p) => ({
              ...p,
              leaveRequests: [{ id: uid('lv'), staffId: teacher.id, fromDate: todayISO(), toDate: todayISO(), reason: leaveReason.trim(), status: 'pending' }, ...p.leaveRequests],
            }));
            setLeaveReason('');
            setSent(true);
            setTimeout(() => setSent(false), 3000);
          }} className="space-y-3">
            <textarea required rows={3} className={inputCls} placeholder="ছুটির কারণ লিখুন..." value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} />
            <button type="submit" className={btnPrimary}>আবেদন জমা দিন</button>
            {sent && <p className="text-xs text-emerald-700 font-semibold">ছুটির আবেদন সফলভাবে জমা হয়েছে!</p>}
          </form>
        </div>
      </div>
    </div>
  );
};

// 3. Certificates & TC
const CERT_TITLES = {
  tc: 'ছাড়পত্র (Transfer Certificate)',
  character: 'চারিত্রিক সনদপত্র',
  study: 'অধ্যয়নরত প্রত্যয়নপত্র',
  hifz: 'হিফজুল কুরআন সমাপনী সনদ',
};

export const CertificatesPage: React.FC = () => {
  const { data, updateData } = useMadrasaStore();
  const [form, setForm] = useState({
    studentId: data.students[0]?.id || '',
    type: 'hifz' as IssuedCertificate['type'],
    remarks: 'উত্তম চরিত্র ও নিয়মিত উপস্থিতির জন্য প্রশংসার দাবিদার।',
  });
  const [preview, setPreview] = useState<IssuedCertificate | null>(data.certificates[0] || null);

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const cert: IssuedCertificate = {
      id: uid('cf'),
      serialNo: `CERT-2026-${String(data.certificates.length + 1).padStart(3, '0')}`,
      date: todayISO(),
      ...form,
    };
    updateData((p) => ({ ...p, certificates: [cert, ...p.certificates] }));
    setPreview(cert);
  };

  const previewStu = preview ? data.students.find((s) => s.id === preview.studentId) : null;
  const previewCls = previewStu ? data.classes.find((c) => c.id === previewStu.classId) : null;

  return (
    <div className="space-y-6">
      <PageHeader title="সনদপত্র ও ছাড়পত্র (TC)" subtitle="চারিত্রিক, অধ্যয়নরত, হিফজ সমাপনী সনদ ও TC তৈরি ও প্রিন্ট" showPrint />
      <form onSubmit={handleIssue} className="no-print bg-white border border-slate-200 rounded-xl p-4 grid sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className={labelCls}>শিক্ষার্থী</label>
          <select className={inputCls} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
            {data.students.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>সনদের ধরন</label>
          <select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as IssuedCertificate['type'] })}>
            {Object.entries(CERT_TITLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>মন্তব্য</label>
          <input className={inputCls} value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
        </div>
        <button type="submit" className={btnPrimary}>সনদ ইস্যু করুন</button>
      </form>

      {preview && previewStu && (
        <div className="print-surface bg-white border-[6px] border-double border-emerald-900 rounded-2xl p-8 sm:p-12 text-center max-w-3xl mx-auto">
          <div className="flex justify-center mb-3"><BrandLogo size={56} /></div>
          <p className="font-arabic text-xl text-emerald-900 mb-1">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{data.settings.nameBn}</h2>
          <p className="text-xs text-slate-500 mt-1">{data.settings.addressBn} · {data.settings.eiinOrRegNo}</p>
          <div className="inline-block my-5 px-6 py-2 bg-emerald-900 text-white rounded-lg text-sm font-bold">
            {CERT_TITLES[preview.type]}
          </div>
          <p className="text-xs font-mono text-slate-500 mb-4">ক্রমিক নং: {preview.serialNo} · তারিখ: {preview.date}</p>
          <p className="text-base leading-loose text-slate-800 max-w-xl mx-auto">
            এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, <strong>{previewStu.nameBn}</strong>, পিতা: <strong>{previewStu.fatherName}</strong>,
            রোল নং: <strong className="font-mono">{previewStu.roll}</strong>, রেজি নং: <strong className="font-mono">{previewStu.regNo}</strong>,
            জামাত/শ্রেণি: <strong>{previewCls?.nameBn || '-'}</strong>। {preview.remarks}
          </p>
          <p className="text-sm text-emerald-900 font-semibold mt-5">আমরা তার উজ্জ্বল ভবিষ্যৎ ও দ্বীনি কামিয়াবি কামনা করি।</p>
          <div className="mt-12 pt-4 border-t border-slate-200 flex justify-between text-xs font-semibold text-slate-700">
            <span>শিক্ষাসচিবের স্বাক্ষর</span>
            <span>মুহতামিমের স্বাক্ষর ও সিল</span>
          </div>
        </div>
      )}

      <div className="no-print flex justify-center">
        <button type="button" onClick={printPage} className={btnSecondary}><Printer className="w-4 h-4" /> সনদটি প্রিন্ট করুন</button>
      </div>
    </div>
  );
};

// 4. Student Promotion
export const PromotionPage: React.FC = () => {
  const { data, updateData } = useMadrasaStore();
  const [fromClassId, setFromClassId] = useState(data.classes[0]?.id || '');
  const [toClassId, setToClassId] = useState(data.classes[1]?.id || '');
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  const candidates = data.students.filter((s) => s.classId === fromClassId && s.status === 'active');

  const handlePromoteAll = () => {
    if (!fromClassId || !toClassId || fromClassId === toClassId || candidates.length === 0) return;
    const targetCls = data.classes.find((c) => c.id === toClassId);
    updateData((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.classId === fromClassId && s.status === 'active'
          ? {
              ...s,
              classId: toClassId,
              departmentId: targetCls?.departmentId || s.departmentId,
            }
          : s
      ),
    }));
    setDoneMsg(`${candidates.length} জন শিক্ষার্থীকে সফলভাবে "${targetCls?.nameBn}" জামাতে উত্তীর্ণ করা হয়েছে।`);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="শিক্ষার্থী প্রমোশন / জামাত উত্তীর্ণ" subtitle="নতুন শিক্ষাবর্ষে এক ক্লিকে পুরো ক্লাসের শিক্ষার্থীদের পরবর্তী জামাতে উন্নীত করুন" />
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid md:grid-cols-3 gap-4 items-end">
        <div>
          <label className={labelCls}>বর্তমান জামাত / ক্লাস</label>
          <select className={inputCls} value={fromClassId} onChange={(e) => setFromClassId(e.target.value)}>
            {data.classes.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>পরবর্তী জামাত / ক্লাস</label>
          <select className={inputCls} value={toClassId} onChange={(e) => setToClassId(e.target.value)}>
            {data.classes.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}
          </select>
        </div>
        <button type="button" onClick={handlePromoteAll} className={btnPrimary}>
          সবাইকে প্রমোশন দিন ({candidates.length} জন)
        </button>
      </div>
      {doneMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {doneMsg}
        </div>
      )}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-3">উত্তীর্ণযোগ্য শিক্ষার্থী ({candidates.length})</h3>
        <div className="divide-y divide-slate-100">
          {candidates.map((s) => (
            <div key={s.id} className="py-2.5 flex justify-between text-sm">
              <span><strong className="font-mono text-xs text-slate-400 mr-2">#{s.roll}</strong>{s.nameBn}</span>
              <span className="text-xs text-slate-500">পিতা: {s.fatherName}</span>
            </div>
          ))}
          {candidates.length === 0 && <p className="text-xs text-slate-400">এই জামাতে কোনো শিক্ষার্থী নেই।</p>}
        </div>
      </div>
    </div>
  );
};

// 5. Consolidated Reports Page
export const ReportsPage: React.FC = () => {
  const { data, lang } = useMadrasaStore();
  const totalIncome = data.ledger.filter((l) => l.type === 'income').reduce((s, l) => s + l.amount, 0);
  const totalExpense = data.ledger.filter((l) => l.type === 'expense').reduce((s, l) => s + l.amount, 0);
  const totalDues = data.students.reduce((s, st) => s + st.monthlyDue, 0);
  const orphanCount = data.students.filter((s) => s.category === 'orphan').length;

  return (
    <div className="space-y-6">
      <PrintHeader title="সমন্বিত মাদ্রাসা বার্ষিক ও মাসিক রিপোর্ট" />
      <PageHeader title="রিপোর্ট সমূহ ও প্রিন্ট সেন্টার" subtitle="শিক্ষার্থী, হাজিরা, ফি বকেয়া, তহবিল আয়-ব্যয় ও হিফজ সারসংক্ষেপ" showPrint />

      <div className="print-surface bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-b border-slate-200 pb-5">
          <div><p className="text-xs text-slate-500">মোট শিক্ষার্থী</p><p className="text-2xl font-bold text-slate-900 tabular-nums">{formatNum(data.students.length, lang)}</p><p className="text-[11px] text-slate-400">এতিম: {formatNum(orphanCount, lang)} জন</p></div>
          <div><p className="text-xs text-slate-500">মোট আয়</p><p className="text-2xl font-bold text-emerald-800 tabular-nums">{formatTaka(totalIncome, lang)}</p></div>
          <div><p className="text-xs text-slate-500">মোট ব্যয়</p><p className="text-2xl font-bold text-rose-700 tabular-nums">{formatTaka(totalExpense, lang)}</p></div>
          <div><p className="text-xs text-slate-500">মোট বকেয়া ফি</p><p className="text-2xl font-bold text-amber-700 tabular-nums">{formatTaka(totalDues, lang)}</p></div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3">তহবিল ভিত্তিক আয়-ব্যয় সারসংক্ষেপ</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-2.5 px-3">তহবিল</th>
                <th className="py-2.5 px-3 text-right">আয়</th>
                <th className="py-2.5 px-3 text-right">ব্যয়</th>
                <th className="py-2.5 px-3 text-right">ব্যালেন্স</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(['general', 'zakat', 'lillah', 'orphan', 'mosque'] as FundType[]).map((f) => {
                const inc = data.ledger.filter((l) => l.fund === f && l.type === 'income').reduce((s, l) => s + l.amount, 0);
                const exp = data.ledger.filter((l) => l.fund === f && l.type === 'expense').reduce((s, l) => s + l.amount, 0);
                return (
                  <tr key={f}>
                    <td className="py-2.5 px-3 font-medium">{FUND_LABELS[f][lang]}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-emerald-700">{formatTaka(inc, lang)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-rose-700">{formatTaka(exp, lang)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-bold">{formatTaka(inc - exp, lang)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="pt-4 border-t border-slate-200 flex justify-between text-xs text-slate-500">
          <span>প্রস্তুতকৃত তারিখ: {todayISO()}</span>
          <span>মুহতামিমের স্বাক্ষর: ________________</span>
        </div>
      </div>
    </div>
  );
};
