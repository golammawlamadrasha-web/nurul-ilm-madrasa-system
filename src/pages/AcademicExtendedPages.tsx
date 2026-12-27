import React, { useMemo, useState } from 'react';
import { Shuffle, Plus, Trash2, CheckCircle2, RefreshCw, Printer } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { DEPT_LABELS } from '../i18n';
import { formatNum, formatTaka, todayISO, uid, printPage } from '../utils/format';
import type {
  AdmissionLotteryResult,
  AkhlaqReport,
  AlumniRecord,
  BoardRegistration,
  DepartmentId,
  StudentBookEntry,
} from '../types';
import {
  PageHeader,
  Modal,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
} from '../components/ui/Shared';

// 1. Admission Exam, Lottery, Quota & Session Change
export const AdmissionExamPage: React.FC = () => {
  const { data, updateData, lang, logActivity } = useMadrasaStore();
  const [tab, setTab] = useState<'exam' | 'lottery' | 'session'>('exam');
  const [seatQuota, setSeatQuota] = useState(2);
  const [orphanQuota, setOrphanQuota] = useState(1);
  const [newSession, setNewSession] = useState('২০২৭-২০২৮');
  const [newHijri, setNewHijri] = useState('১৪৪৯ হিজরি');
  const [msg, setMsg] = useState<string | null>(null);

  const classMap = useMemo(
    () => Object.fromEntries(data.classes.map((c) => [c.id, c.nameBn])),
    [data.classes]
  );

  const meritSorted = useMemo(
    () =>
      [...data.admissions].sort((a, b) => (b.examScore || 0) - (a.examScore || 0)),
    [data.admissions]
  );

  const updateScore = (id: string, score: number) => {
    updateData((p) => ({
      ...p,
      admissions: p.admissions.map((a) => (a.id === id ? { ...a, examScore: score } : a)),
    }));
  };

  const runLottery = () => {
    const orphans = data.admissions.filter((a) => a.category === 'orphan');
    const others = data.admissions.filter((a) => a.category !== 'orphan');
    const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);
    const drawnOrphans = shuffle(orphans);
    const drawnOthers = shuffle(others);

    const results: AdmissionLotteryResult[] = [];
    let rank = 1;
    drawnOrphans.forEach((a, idx) => {
      results.push({
        id: uid('lt'),
        admissionId: a.id,
        studentNameBn: a.studentNameBn,
        category: a.category,
        classId: a.classId,
        rank: rank++,
        status: idx < orphanQuota ? 'selected' : 'waiting',
        drawnAt: todayISO(),
      });
    });
    drawnOthers.forEach((a, idx) => {
      results.push({
        id: uid('lt'),
        admissionId: a.id,
        studentNameBn: a.studentNameBn,
        category: a.category,
        classId: a.classId,
        rank: rank++,
        status: idx < seatQuota ? 'selected' : 'waiting',
        drawnAt: todayISO(),
      });
    });

    updateData((p) => ({ ...p, lotteryResults: results }));
    logActivity(`ভর্তি লটারি সম্পন্ন (আসন: ${seatQuota}, এতিম কোটা: ${orphanQuota})`, 'ভর্তি পরীক্ষা ও লটারি');
    setMsg(`লটারি সম্পন্ন হয়েছে! নির্বাচিত: ${results.filter((r) => r.status === 'selected').length} জন, অপেক্ষমাণ: ${results.filter((r) => r.status === 'waiting').length} জন।`);
  };

  const handleSessionChange = (e: React.FormEvent) => {
    e.preventDefault();
    updateData((p) => ({
      ...p,
      settings: { ...p.settings, academicYear: newSession, hijriYear: newHijri },
    }));
    logActivity(`শিক্ষাবর্ষ পরিবর্তন: ${newSession} (${newHijri})`, 'ভর্তি পরীক্ষা ও লটারি');
    setMsg(`সফলভাবে নতুন শিক্ষাবর্ষ "${newSession} (${newHijri})" চালু হয়েছে।`);
  };

  return (
    <div className="space-y-5">
      <PrintHeader title="ভর্তি পরীক্ষার মেধা ও লটারি তালিকা" />
      <PageHeader
        title="ভর্তি পরীক্ষা, লটারি ও সেশন পরিবর্তন"
        subtitle="আসন/কোটা নির্ধারণ, নম্বরভিত্তিক মেধা ও অপেক্ষমাণ তালিকা এবং লটারি ড্র"
        showPrint
      />

      {msg && (
        <div className="no-print p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {msg}
        </div>
      )}

      <div className="no-print flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit">
        {[
          { k: 'exam', label: 'ভর্তি পরীক্ষা ও মেধাতালিকা' },
          { k: 'lottery', label: 'লটারি ড্র ও কোটা' },
          { k: 'session', label: 'সেশন / শিক্ষাবর্ষ পরিবর্তন' },
        ].map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setTab(t.k as typeof tab)}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${
              tab === t.k ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'exam' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">মেধাক্রম</th>
                <th className="py-3 px-4">ফরম নং</th>
                <th className="py-3 px-4">আবেদনকারী</th>
                <th className="py-3 px-4">জামাত ও কোটা</th>
                <th className="py-3 px-4 text-right">লিখিত নম্বর (১০০)</th>
                <th className="py-3 px-4">ফলাফল তালিকা</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {meritSorted.map((a, idx) => {
                const isMerit = idx < seatQuota + orphanQuota;
                return (
                  <tr key={a.id}>
                    <td className="py-3 px-4 font-bold text-emerald-900 tabular-nums">#{formatNum(idx + 1, lang)}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">{a.formNo}</td>
                    <td className="py-3 px-4 font-semibold">{a.studentNameBn}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {classMap[a.classId]} · {a.category === 'orphan' ? 'এতিম' : a.category === 'poor' ? 'অসচ্ছল' : 'সাধারণ'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={a.examScore ?? 0}
                        onChange={(e) => updateScore(a.id, Number(e.target.value))}
                        className="w-20 text-right px-2 py-1 text-xs border border-slate-300 rounded-md tabular-nums"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel tone={isMerit ? 'green' : 'amber'}>
                        {isMerit ? 'মেধাতালিকা' : 'অপেক্ষমাণ'}
                      </StatusLabel>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'lottery' && (
        <div className="space-y-4">
          <div className="no-print bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-end gap-4">
            <div>
              <label className={labelCls}>সাধারণ আসন সংখ্যা</label>
              <input type="number" min={1} className={`${inputCls} w-36`} value={seatQuota} onChange={(e) => setSeatQuota(Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>এতিম কোটা আসন</label>
              <input type="number" min={0} className={`${inputCls} w-36`} value={orphanQuota} onChange={(e) => setOrphanQuota(Number(e.target.value))} />
            </div>
            <button type="button" onClick={runLottery} className={btnPrimary}>
              <Shuffle className="w-4 h-4" /> লটারি ড্র করুন
            </button>
          </div>

          <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">ক্রম</th>
                  <th className="py-3 px-4">শিক্ষার্থীর নাম</th>
                  <th className="py-3 px-4">জামাত</th>
                  <th className="py-3 px-4">কোটা</th>
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4">নির্বাচন অবস্থা</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.lotteryResults.map((lt) => (
                  <tr key={lt.id}>
                    <td className="py-3 px-4 font-bold tabular-nums">#{formatNum(lt.rank, lang)}</td>
                    <td className="py-3 px-4 font-semibold">{lt.studentNameBn}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{classMap[lt.classId] || '-'}</td>
                    <td className="py-3 px-4 text-xs">{lt.category === 'orphan' ? 'এতিম' : lt.category === 'poor' ? 'অসচ্ছল' : 'সাধারণ'}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{lt.drawnAt}</td>
                    <td className="py-3 px-4">
                      <StatusLabel tone={lt.status === 'selected' ? 'green' : 'amber'}>
                        {lt.status === 'selected' ? 'নির্বাচিত' : 'অপেক্ষমাণ'}
                      </StatusLabel>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'session' && (
        <form onSubmit={handleSessionChange} className="bg-white border border-slate-200 rounded-xl p-6 max-w-xl space-y-4">
          <h3 className="text-base font-bold text-slate-900">নতুন শিক্ষাবর্ষ / সেশন চালু করুন</h3>
          <p className="text-xs text-slate-500">
            বর্তমান সেশন: <strong>{data.settings.academicYear} ({data.settings.hijriYear})</strong>
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className={labelCls}>নতুন ইংরেজি শিক্ষাবর্ষ</label><input required className={inputCls} value={newSession} onChange={(e) => setNewSession(e.target.value)} /></div>
            <div><label className={labelCls}>নতুন হিজরি সন</label><input required className={inputCls} value={newHijri} onChange={(e) => setNewHijri(e.target.value)} /></div>
          </div>
          <button type="submit" className={btnPrimary}>
            <RefreshCw className="w-4 h-4" /> সেশন আপডেট করুন
          </button>
        </form>
      )}
    </div>
  );
};

// 2. Student Book (Daily Class Diary / Homework / Behaviour / Progress)
export const StudentBookPage: React.FC = () => {
  const { data, updateData, logActivity } = useMadrasaStore();
  const [filterStu, setFilterStu] = useState('all');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: data.students[0]?.id || '',
    subject: 'হিফজ ও তাজউইদ',
    classwork: '',
    homework: '',
    behaviour: 'উত্তম' as StudentBookEntry['behaviour'],
    progressNote: '',
  });

  const rows = filterStu === 'all' ? data.studentBooks : data.studentBooks.filter((r) => r.studentId === filterStu);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.classwork.trim()) return;
    const entry: StudentBookEntry = {
      id: uid('sb'),
      date: todayISO(),
      ...form,
      parentAck: false,
    };
    updateData((p) => ({ ...p, studentBooks: [entry, ...p.studentBooks] }));
    logActivity('নতুন স্টুডেন্ট বুক/ডায়েরি এন্ট্রি যোগ', 'স্টুডেন্ট বুক');
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PrintHeader title="ছাত্র ডায়েরি / স্টুডেন্ট বুক রিপোর্ট" />
      <PageHeader
        title="স্টুডেন্ট বুক (দৈনিক ডায়েরি ও আচরণ)"
        subtitle="প্রতি শিক্ষার্থীর দৈনিক শ্রেণি কাজ, বাড়ির কাজ, আচরণ ও অভিভাবকের স্বাক্ষর"
        showPrint
        actions={
          <div className="flex gap-2">
            <select className={`${inputCls} w-auto`} value={filterStu} onChange={(e) => setFilterStu(e.target.value)}>
              <option value="all">সকল শিক্ষার্থী</option>
              {data.students.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}
            </select>
            <button type="button" onClick={() => setOpen(true)} className={btnPrimary}><Plus className="w-4 h-4" /> ডায়েরি এন্ট্রি</button>
          </div>
        }
      />

      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">তারিখ</th>
                <th className="py-3 px-4">শিক্ষার্থী</th>
                <th className="py-3 px-4">বিষয়</th>
                <th className="py-3 px-4">শ্রেণির কাজ / বাড়ির কাজ</th>
                <th className="py-3 px-4">আচরণ</th>
                <th className="py-3 px-4">অভিভাবক স্বাক্ষর</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => {
                const stu = data.students.find((s) => s.id === r.studentId);
                return (
                  <tr key={r.id}>
                    <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{r.date}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{stu?.nameBn || '-'}</td>
                    <td className="py-3 px-4 text-xs">{r.subject}</td>
                    <td className="py-3 px-4 text-xs">
                      <p><strong>পাঠ:</strong> {r.classwork}</p>
                      <p className="text-slate-600"><strong>কাজ:</strong> {r.homework}</p>
                      {r.progressNote && <p className="text-slate-400">{r.progressNote}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel tone={r.behaviour === 'সতর্কতা' ? 'red' : r.behaviour === 'সাধারণ' ? 'amber' : 'green'}>
                        {r.behaviour}
                      </StatusLabel>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => updateData((p) => ({ ...p, studentBooks: p.studentBooks.map((x) => x.id === r.id ? { ...x, parentAck: !x.parentAck } : x) }))}
                        className={`px-2.5 py-1 text-xs rounded-lg font-semibold cursor-pointer ${r.parentAck ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}
                      >
                        {r.parentAck ? 'স্বাক্ষরিত' : 'বাকি'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="নতুন ডায়েরি এন্ট্রি">
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>শিক্ষার্থী</label><select className={inputCls} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>{data.students.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}</select></div>
            <div><label className={labelCls}>বিষয়</label><input className={inputCls} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
          </div>
          <div><label className={labelCls}>শ্রেণির কাজ *</label><input required className={inputCls} value={form.classwork} onChange={(e) => setForm({ ...form, classwork: e.target.value })} /></div>
          <div><label className={labelCls}>বাড়ির কাজ</label><input className={inputCls} value={form.homework} onChange={(e) => setForm({ ...form, homework: e.target.value })} /></div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>আচরণ</label>
              <select className={inputCls} value={form.behaviour} onChange={(e) => setForm({ ...form, behaviour: e.target.value as StudentBookEntry['behaviour'] })}>
                <option value="উত্তম">উত্তম</option><option value="ভালো">ভালো</option><option value="সাধারণ">সাধারণ</option><option value="সতর্কতা">সতর্কতা</option>
              </select>
            </div>
            <div><label className={labelCls}>অগ্রগতি মন্তব্য</label><input className={inputCls} value={form.progressNote} onChange={(e) => setForm({ ...form, progressNote: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setOpen(false)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>সংরক্ষণ</button></div>
        </form>
      </Modal>
    </div>
  );
};

// 3. Board Exam Registration
export const BoardRegPage: React.FC = () => {
  const { data, updateData, lang, logActivity } = useMadrasaStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    examBoard: 'বেফাকুল মাদারিসিল আরাবিয়া',
    markaz: 'জামিয়া রাহমানিয়া, ঢাকা',
    studentId: data.students[0]?.id || '',
    nameAr: '',
    nameEn: '',
    regNo: '',
    fee: 1200,
    paid: true,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = data.students.find((s) => s.id === form.studentId);
    const rec: BoardRegistration = {
      id: uid('brg'),
      examBoard: form.examBoard,
      markaz: form.markaz,
      studentId: form.studentId,
      nameAr: form.nameAr,
      nameEn: form.nameEn || stu?.nameEn || '',
      regNo: form.regNo || `BFQ-2026-${4420 + data.boardRegistrations.length}`,
      fee: Number(form.fee) || 0,
      paid: form.paid,
      date: todayISO(),
    };
    updateData((p) => ({ ...p, boardRegistrations: [rec, ...p.boardRegistrations] }));
    logActivity(`বোর্ড রেজিস্ট্রেশন সম্পন্ন: ${stu?.nameBn}`, 'বোর্ড রেজিস্ট্রেশন');
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PrintHeader title="বোর্ড পরীক্ষা রেজিস্ট্রেশন তালিকা (বেফাক / আলিয়া)" />
      <PageHeader
        title="বোর্ড পরীক্ষা রেজিস্ট্রেশন"
        subtitle="মারকায, বোর্ড ফি, আরবি ও ইংরেজি নামসহ নিবন্ধিত শিক্ষার্থীদের তালিকা"
        showPrint
        actions={<button type="button" onClick={() => setOpen(true)} className={btnPrimary}><Plus className="w-4 h-4" /> নতুন রেজিস্ট্রেশন</button>}
      />
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">রেজি নং</th>
                <th className="py-3 px-4">শিক্ষার্থী (বাংলা / EN / আরবি)</th>
                <th className="py-3 px-4">বোর্ড ও মারকায</th>
                <th className="py-3 px-4 text-right">ফি</th>
                <th className="py-3 px-4">অবস্থা</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.boardRegistrations.map((br) => {
                const stu = data.students.find((s) => s.id === br.studentId);
                return (
                  <tr key={br.id}>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-900">{br.regNo}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{stu?.nameBn || '-'}</p>
                      <p className="text-xs text-slate-500">{br.nameEn}</p>
                      <p className="font-arabic text-base text-emerald-900">{br.nameAr}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <p className="font-medium text-slate-800">{br.examBoard}</p>
                      <p className="text-slate-500">মারকায: {br.markaz}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums text-xs">{formatTaka(br.fee, lang)}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => updateData((p) => ({ ...p, boardRegistrations: p.boardRegistrations.map((x) => x.id === br.id ? { ...x, paid: !x.paid } : x) }))}
                        className="cursor-pointer"
                      >
                        <StatusLabel tone={br.paid ? 'green' : 'amber'}>{br.paid ? 'পরিশোধিত' : 'বকেয়া'}</StatusLabel>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="নতুন বোর্ড রেজিস্ট্রেশন">
        <form onSubmit={handleSave} className="space-y-3">
          <div><label className={labelCls}>শিক্ষার্থী</label><select className={inputCls} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>{data.students.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}</select></div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>বোর্ড</label><input className={inputCls} value={form.examBoard} onChange={(e) => setForm({ ...form, examBoard: e.target.value })} /></div>
            <div><label className={labelCls}>মারকায</label><input className={inputCls} value={form.markaz} onChange={(e) => setForm({ ...form, markaz: e.target.value })} /></div>
            <div><label className={labelCls}>নাম (আরবি)</label><input className={`${inputCls} font-arabic text-right`} dir="rtl" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} placeholder="الاسم بالعربية" /></div>
            <div><label className={labelCls}>নাম (ইংরেজি)</label><input className={inputCls} value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} /></div>
            <div><label className={labelCls}>রেজি নম্বর</label><input className={inputCls} value={form.regNo} onChange={(e) => setForm({ ...form, regNo: e.target.value })} /></div>
            <div><label className={labelCls}>ফি (৳)</label><input type="number" className={inputCls} value={form.fee} onChange={(e) => setForm({ ...form, fee: Number(e.target.value) })} /></div>
          </div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setOpen(false)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>সংরক্ষণ</button></div>
        </form>
      </Modal>
    </div>
  );
};

// 4. Syllabus & Lesson Plan Tracker
export const SyllabusPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [form, setForm] = useState({ classId: data.classes[0]?.id || '', subject: '', chapter: '', targetDate: todayISO() });

  const classMap = Object.fromEntries(data.classes.map((c) => [c.id, c.nameBn]));

  return (
    <div className="space-y-5">
      <PrintHeader title="সিলেবাস ও পাঠ পরিকল্পনা অগ্রগতি" />
      <PageHeader title="সিলেবাস ও পাঠ পরিকল্পনা ট্র্যাকার" subtitle="অধ্যায়ভিত্তিক অগ্রগতি (%) এবং সম্পন্ন অবস্থা হালনাগাদ" showPrint />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.subject.trim() || !form.chapter.trim()) return;
          updateData((p) => ({
            ...p,
            syllabus: [{ id: uid('sy'), ...form, progress: 0, status: 'pending' }, ...p.syllabus],
          }));
          setForm({ ...form, subject: '', chapter: '' });
        }}
        className="no-print bg-white border border-slate-200 rounded-xl p-4 grid sm:grid-cols-5 gap-3"
      >
        <select className={inputCls} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}>{data.classes.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}</select>
        <input required className={inputCls} placeholder="বিষয় / কিতাব" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <input required className={inputCls} placeholder="অধ্যায় / পাঠ" value={form.chapter} onChange={(e) => setForm({ ...form, chapter: e.target.value })} />
        <input type="date" className={inputCls} value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
        <button type="submit" className={btnPrimary}>+ যোগ করুন</button>
      </form>

      <div className="print-surface bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {data.syllabus.map((sy) => (
          <div key={sy.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-500">{classMap[sy.classId]} · লক্ষ্য: {sy.targetDate}</p>
              <p className="text-sm font-bold text-slate-900">{sy.subject} — {sy.chapter}</p>
              <div className="flex items-center gap-3 mt-2 max-w-md">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={sy.progress}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updateData((p) => ({
                      ...p,
                      syllabus: p.syllabus.map((x) =>
                        x.id === sy.id
                          ? { ...x, progress: val, status: val === 100 ? 'completed' : val > 0 ? 'in_progress' : 'pending' }
                          : x
                      ),
                    }));
                  }}
                  className="flex-1 accent-emerald-800 no-print"
                />
                <span className="text-xs font-bold text-emerald-900 tabular-nums w-10 text-right">{formatNum(sy.progress, lang)}%</span>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <StatusLabel tone={sy.status === 'completed' ? 'green' : sy.status === 'in_progress' ? 'blue' : 'amber'}>
                {sy.status === 'completed' ? 'সম্পন্ন' : sy.status === 'in_progress' ? 'চলমান' : 'শুরু হয়নি'}
              </StatusLabel>
              <button type="button" onClick={() => updateData((p) => ({ ...p, syllabus: p.syllabus.filter((x) => x.id !== sy.id) }))} className="no-print text-slate-400 hover:text-rose-700 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 5. Character / Akhlaq Report
export const AkhlaqPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: data.students[0]?.id || '',
    prayerScore: 5,
    adabScore: 5,
    cleanlinessScore: 4,
    honestyScore: 5,
    obedienceScore: 5,
    remarks: '',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const rec: AkhlaqReport = { id: uid('ak'), date: todayISO(), ...form };
    updateData((p) => ({ ...p, akhlaqReports: [rec, ...p.akhlaqReports] }));
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PrintHeader title="শিক্ষার্থীদের আখলাক ও চরিত্র মূল্যায়ন রিপোর্ট" />
      <PageHeader
        title="আখলাক ও চরিত্র রিপোর্ট"
        subtitle="নামাজের পাবন্দি, আদব, পরিচ্ছন্নতা, সততা ও আনুগত্য মূল্যায়ন (৫ এর মধ্যে)"
        showPrint
        actions={<button type="button" onClick={() => setOpen(true)} className={btnPrimary}><Plus className="w-4 h-4" /> নতুন মূল্যায়ন</button>}
      />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.akhlaqReports.map((ak) => {
          const stu = data.students.find((s) => s.id === ak.studentId);
          const total = ak.prayerScore + ak.adabScore + ak.cleanlinessScore + ak.honestyScore + ak.obedienceScore;
          const grade = total >= 23 ? 'মুমতায (আদর্শ)' : total >= 19 ? 'জায়্যিদ জিদ্দান' : total >= 15 ? 'ভালো' : 'উন্নতি প্রয়োজন';
          return (
            <div key={ak.id} className="print-surface bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-slate-400">{ak.date}</p>
                  <h3 className="font-bold text-slate-900">{stu?.nameBn || '-'}</h3>
                </div>
                <span className="text-sm font-bold text-emerald-800 tabular-nums">{formatNum(total, lang)} / {formatNum(25, lang)}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-600">
                <p>নামাজ: <strong>{formatNum(ak.prayerScore, lang)}/৫</strong></p>
                <p>আদব: <strong>{formatNum(ak.adabScore, lang)}/৫</strong></p>
                <p>পরিচ্ছন্নতা: <strong>{formatNum(ak.cleanlinessScore, lang)}/৫</strong></p>
                <p>সততা: <strong>{formatNum(ak.honestyScore, lang)}/৫</strong></p>
                <p className="col-span-2">আনুগত্য: <strong>{formatNum(ak.obedienceScore, lang)}/৫</strong></p>
              </div>
              <p className="text-xs font-semibold text-amber-700 pt-2 border-t border-slate-100">মান: {grade}</p>
              {ak.remarks && <p className="text-xs text-slate-500">{ak.remarks}</p>}
              <button type="button" onClick={printPage} className="no-print text-xs text-emerald-800 font-semibold inline-flex items-center gap-1 cursor-pointer"><Printer className="w-3.5 h-3.5" /> প্রিন্ট</button>
            </div>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="আখলাক মূল্যায়ন এন্ট্রি">
        <form onSubmit={handleSave} className="space-y-3">
          <div><label className={labelCls}>শিক্ষার্থী</label><select className={inputCls} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>{data.students.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ['prayerScore', 'নামাজ (১-৫)'],
              ['adabScore', 'আদব (১-৫)'],
              ['cleanlinessScore', 'পরিচ্ছন্নতা (১-৫)'],
              ['honestyScore', 'সততা (১-৫)'],
              ['obedienceScore', 'আনুগত্য (১-৫)'],
            ].map(([k, lbl]) => (
              <div key={k}>
                <label className={labelCls}>{lbl}</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  className={inputCls}
                  value={form[k as keyof typeof form] as number}
                  onChange={(e) => setForm({ ...form, [k]: Number(e.target.value) })}
                />
              </div>
            ))}
          </div>
          <div><label className={labelCls}>মন্তব্য</label><input className={inputCls} value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} /></div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setOpen(false)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>সংরক্ষণ</button></div>
        </form>
      </Modal>
    </div>
  );
};

// 6. Graduates / Faregin Alumni List
export const AlumniPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    nameBn: '',
    fatherName: '',
    departmentId: 'kitab' as DepartmentId,
    graduationYear: '২০২৫',
    phone: '',
    currentRole: '',
    address: '',
  });

  const rows = data.alumni.filter(
    (a) => a.nameBn.includes(search) || a.currentRole.includes(search) || a.graduationYear.includes(search)
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameBn.trim()) return;
    const rec: AlumniRecord = { id: uid('al'), ...form };
    updateData((p) => ({ ...p, alumni: [rec, ...p.alumni] }));
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PrintHeader title="ফারেগীন ও প্রাক্তন শিক্ষার্থী তালিকা" />
      <PageHeader
        title="ফারেগীন / প্রাক্তন ছাত্র তালিকা"
        subtitle="হাফেজ ও আলেম স্নাতকদের সালভিত্তিক তালিকা, বর্তমান কর্মস্থল ও যোগাযোগ"
        showPrint
        actions={<button type="button" onClick={() => setOpen(true)} className={btnPrimary}><Plus className="w-4 h-4" /> নতুন ফারেগ যুক্ত</button>}
      />
      <div className="no-print max-w-sm">
        <input className={inputCls} placeholder="নাম, সাল বা পেশা দিয়ে খুঁজুন..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
            <th className="py-3 px-4">নাম ও পিতা</th><th className="py-3 px-4">বিভাগ ও সন</th><th className="py-3 px-4">বর্তমান পেশা / খেদমত</th><th className="py-3 px-4">ফোন ও ঠিকানা</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((al) => (
              <tr key={al.id}>
                <td className="py-3 px-4"><p className="font-semibold text-slate-900">{al.nameBn}</p><p className="text-xs text-slate-400">পিতা: {al.fatherName}</p></td>
                <td className="py-3 px-4 text-xs">{DEPT_LABELS[al.departmentId][lang]} · ফারেগ: {al.graduationYear}</td>
                <td className="py-3 px-4 text-xs text-emerald-900 font-medium">{al.currentRole}</td>
                <td className="py-3 px-4 text-xs text-slate-600">{al.phone} · {al.address}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="নতুন ফারেগ / প্রাক্তন ছাত্র">
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>নাম *</label><input required className={inputCls} value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} /></div>
            <div><label className={labelCls}>পিতার নাম</label><input className={inputCls} value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} /></div>
            <div><label className={labelCls}>বিভাগ</label><select className={inputCls} value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value as DepartmentId })}>{data.departments.map((d) => <option key={d.id} value={d.id}>{d.nameBn}</option>)}</select></div>
            <div><label className={labelCls}>ফারেগ সন</label><input className={inputCls} value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} /></div>
            <div><label className={labelCls}>ফোন</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={labelCls}>ঠিকানা</label><input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          </div>
          <div><label className={labelCls}>বর্তমান পেশা / খেদমত</label><input className={inputCls} value={form.currentRole} onChange={(e) => setForm({ ...form, currentRole: e.target.value })} /></div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setOpen(false)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>সংরক্ষণ</button></div>
        </form>
      </Modal>
    </div>
  );
};
