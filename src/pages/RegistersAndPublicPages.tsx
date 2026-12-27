import React, { useState } from 'react';
import { Printer, CheckCircle2, HeartHandshake, Globe, Plus, Trash2 } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { DEPT_LABELS, FUND_LABELS } from '../i18n';
import { formatNum, formatTaka, todayISO, uid, printPage } from '../utils/format';
import type { DepartmentId, FundType, StudentCategory, StudentType } from '../types';
import {
  PageHeader,
  BrandLogo,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
} from '../components/ui/Shared';

// 1. Official Printable Register Books
export const RegistersPage: React.FC = () => {
  const { data, lang } = useMadrasaStore();
  const [reg, setReg] = useState<'admission' | 'attendance' | 'fee' | 'accounts'>('admission');
  const classMap = Object.fromEntries(data.classes.map((c) => [c.id, c.nameBn]));

  const titles = {
    admission: 'দাপ্তরিক ভর্তি রেজিস্টার বই',
    attendance: 'দৈনিক হাজিরা রেজিস্টার বই',
    fee: 'ফি আদায় রেজিস্টার বই',
    accounts: 'আয়-ব্যয় ও ক্যাশ রেজিস্টার বই',
  };

  return (
    <div className="space-y-5">
      <PrintHeader title={titles[reg]} subtitle={`শিক্ষাবর্ষ: ${data.settings.academicYear}`} />
      <PageHeader title="দাপ্তরিক রেজিস্টার বই সমূহ" subtitle="প্রিন্টযোগ্য ভর্তি, হাজিরা, ফি আদায় ও হিসাব রেজিস্টার" showPrint />
      <div className="no-print flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit">
        {([
          ['admission', 'ভর্তি রেজিস্টার'],
          ['attendance', 'হাজিরা রেজিস্টার'],
          ['fee', 'ফি রেজিস্টার'],
          ['accounts', 'হিসাব রেজিস্টার'],
        ] as const).map(([k, lbl]) => (
          <button key={k} type="button" onClick={() => setReg(k)} className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${reg === k ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
            {lbl}
          </button>
        ))}
      </div>

      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-x-auto">
        {reg === 'admission' && (
          <table className="w-full text-xs border-collapse">
            <thead><tr className="bg-emerald-900 text-white text-left">
              <th className="p-2.5 border border-emerald-800">ক্রম</th><th className="p-2.5 border border-emerald-800">রেজি নং</th><th className="p-2.5 border border-emerald-800">নাম</th><th className="p-2.5 border border-emerald-800">পিতা</th><th className="p-2.5 border border-emerald-800">জামাত</th><th className="p-2.5 border border-emerald-800">ফোন</th><th className="p-2.5 border border-emerald-800">তারিখ</th>
            </tr></thead>
            <tbody>
              {data.students.map((s, i) => (
                <tr key={s.id}>
                  <td className="p-2.5 border border-slate-200 tabular-nums">{formatNum(i + 1, lang)}</td>
                  <td className="p-2.5 border border-slate-200 font-mono">{s.regNo}</td>
                  <td className="p-2.5 border border-slate-200 font-semibold">{s.nameBn}</td>
                  <td className="p-2.5 border border-slate-200">{s.fatherName}</td>
                  <td className="p-2.5 border border-slate-200">{classMap[s.classId]}</td>
                  <td className="p-2.5 border border-slate-200 font-mono">{s.guardianPhone}</td>
                  <td className="p-2.5 border border-slate-200">{s.admissionDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reg === 'attendance' && (
          <table className="w-full text-xs border-collapse">
            <thead><tr className="bg-emerald-900 text-white text-left">
              <th className="p-2.5 border border-emerald-800">রোল</th><th className="p-2.5 border border-emerald-800">শিক্ষার্থী</th><th className="p-2.5 border border-emerald-800">তারিখ</th><th className="p-2.5 border border-emerald-800">মাধ্যম</th><th className="p-2.5 border border-emerald-800">অবস্থা</th>
            </tr></thead>
            <tbody>
              {data.attendance.map((a) => {
                const s = data.students.find((x) => x.id === a.studentId);
                return (
                  <tr key={a.id}>
                    <td className="p-2.5 border border-slate-200 font-mono">{s?.roll || '-'}</td>
                    <td className="p-2.5 border border-slate-200 font-semibold">{s?.nameBn || '-'}</td>
                    <td className="p-2.5 border border-slate-200">{a.date}</td>
                    <td className="p-2.5 border border-slate-200 uppercase">{a.method}</td>
                    <td className="p-2.5 border border-slate-200">{a.status === 'present' ? 'উপস্থিত' : a.status === 'absent' ? 'অনুপস্থিত' : a.status === 'late' ? 'দেরি' : 'ছুটি'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {reg === 'fee' && (
          <table className="w-full text-xs border-collapse">
            <thead><tr className="bg-emerald-900 text-white text-left">
              <th className="p-2.5 border border-emerald-800">রসিদ</th><th className="p-2.5 border border-emerald-800">তারিখ</th><th className="p-2.5 border border-emerald-800">শিক্ষার্থী</th><th className="p-2.5 border border-emerald-800">তহবিল</th><th className="p-2.5 border border-emerald-800 text-right">টাকা</th>
            </tr></thead>
            <tbody>
              {data.feePayments.map((fp) => {
                const s = data.students.find((x) => x.id === fp.studentId);
                return (
                  <tr key={fp.id}>
                    <td className="p-2.5 border border-slate-200 font-mono">{fp.receiptNo}</td>
                    <td className="p-2.5 border border-slate-200">{fp.date}</td>
                    <td className="p-2.5 border border-slate-200 font-semibold">{s?.nameBn || '-'}</td>
                    <td className="p-2.5 border border-slate-200">{FUND_LABELS[fp.fund][lang]}</td>
                    <td className="p-2.5 border border-slate-200 text-right font-bold tabular-nums">{formatTaka(fp.amount, lang)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {reg === 'accounts' && (
          <table className="w-full text-xs border-collapse">
            <thead><tr className="bg-emerald-900 text-white text-left">
              <th className="p-2.5 border border-emerald-800">ভাউচার</th><th className="p-2.5 border border-emerald-800">তারিখ</th><th className="p-2.5 border border-emerald-800">বিবরণ</th><th className="p-2.5 border border-emerald-800">ফান্ড</th><th className="p-2.5 border border-emerald-800 text-right">আয়</th><th className="p-2.5 border border-emerald-800 text-right">ব্যয়</th>
            </tr></thead>
            <tbody>
              {data.ledger.map((l) => (
                <tr key={l.id}>
                  <td className="p-2.5 border border-slate-200 font-mono">{l.voucherNo}</td>
                  <td className="p-2.5 border border-slate-200">{l.date}</td>
                  <td className="p-2.5 border border-slate-200">{l.description}</td>
                  <td className="p-2.5 border border-slate-200">{FUND_LABELS[l.fund][lang]}</td>
                  <td className="p-2.5 border border-slate-200 text-right tabular-nums text-emerald-800">{l.type === 'income' ? formatTaka(l.amount, lang) : '-'}</td>
                  <td className="p-2.5 border border-slate-200 text-right tabular-nums text-rose-700">{l.type === 'expense' ? formatTaka(l.amount, lang) : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// 2. Public Madrasa Website & Online Admission Application
export const PublicSitePage: React.FC = () => {
  const { data, updateData, lang, logActivity } = useMadrasaStore();
  const [form, setForm] = useState({
    studentNameBn: '',
    fatherName: '',
    guardianPhone: '',
    address: '',
    departmentId: 'nurani' as DepartmentId,
    classId: data.classes[0]?.id || '',
    studentType: 'residential' as StudentType,
    category: 'general' as StudentCategory,
  });
  const [submittedNo, setSubmittedNo] = useState<string | null>(null);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentNameBn.trim()) return;
    const formNo = `WEB-2026-${String(data.admissions.length + 1).padStart(3, '0')}`;
    updateData((p) => ({
      ...p,
      admissions: [
        {
          id: uid('adm'),
          formNo,
          studentNameBn: form.studentNameBn.trim(),
          studentNameEn: form.studentNameBn.trim(),
          fatherName: form.fatherName.trim(),
          guardianPhone: form.guardianPhone.trim(),
          address: form.address.trim(),
          departmentId: form.departmentId,
          classId: form.classId,
          studentType: form.studentType,
          category: form.category,
          admissionFee: form.category === 'orphan' ? 0 : 1500,
          paidAmount: 0,
          status: 'pending',
          date: todayISO(),
          examScore: 0,
        },
        ...p.admissions,
      ],
    }));
    logActivity(`অনলাইন ভর্তি আবেদন জমা: ${form.studentNameBn} (${formNo})`, 'পাবলিক ওয়েবসাইট');
    setSubmittedNo(formNo);
    setForm({ ...form, studentNameBn: '', fatherName: '', guardianPhone: '', address: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-900">
          <Globe className="w-4 h-4" /> পাবলিক ওয়েবসাইট প্রিভিউ ও অনলাইন ভর্তি পোর্টাল
        </span>
      </div>

      {/* Hero Banner */}
      <div className="islamic-pattern rounded-2xl p-8 sm:p-12 text-white text-center">
        <div className="flex justify-center mb-3"><BrandLogo size={64} light /></div>
        <p className="font-arabic text-2xl text-amber-300 mb-2">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <h1 className="text-2xl sm:text-4xl font-bold mb-2">{data.settings.nameBn}</h1>
        <p className="text-sm text-emerald-100">{data.settings.addressBn} · প্রতিষ্ঠিত: {data.settings.established}</p>
        <p className="text-xs text-emerald-200 mt-1">{data.settings.eiinOrRegNo} · যোগাযোগ: {data.settings.phone}</p>
      </div>

      {/* Departments */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.departments.map((d) => (
          <div key={d.id} className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="font-arabic text-base text-emerald-900">{d.nameAr}</p>
            <h3 className="font-bold text-slate-900 mt-1">{DEPT_LABELS[d.id][lang]}</h3>
            <p className="text-xs text-slate-500 mt-1.5">{d.description}</p>
          </div>
        ))}
      </div>

      {/* Online Admission Form + Notices */}
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleApply} className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">অনলাইন ভর্তি আবেদন ফরম ({data.settings.academicYear})</h2>
          {submittedNo && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              আপনার অনলাইন আবেদন সফলভাবে জমা হয়েছে! ট্র্যাকিং নম্বর: <strong className="font-mono">{submittedNo}</strong>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>শিক্ষার্থীর নাম *</label><input required className={inputCls} value={form.studentNameBn} onChange={(e) => setForm({ ...form, studentNameBn: e.target.value })} /></div>
            <div><label className={labelCls}>পিতা / অভিভাবকের নাম *</label><input required className={inputCls} value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} /></div>
            <div><label className={labelCls}>মোবাইল নম্বর *</label><input required className={inputCls} value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} /></div>
            <div><label className={labelCls}>বিভাগ</label><select className={inputCls} value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value as DepartmentId })}>{data.departments.map((d) => <option key={d.id} value={d.id}>{d.nameBn}</option>)}</select></div>
            <div><label className={labelCls}>ক্লাস / জামাত</label><select className={inputCls} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}>{data.classes.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}</select></div>
            <div><label className={labelCls}>কোটা</label><select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as StudentCategory })}><option value="general">সাধারণ</option><option value="poor">অসচ্ছল</option><option value="orphan">এতিম (ফ্রি)</option></select></div>
          </div>
          <div><label className={labelCls}>ঠিকানা</label><input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <button type="submit" className={btnPrimary}>আবেদন জমা দিন</button>
        </form>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">সর্বশেষ নোটিশ</h2>
          {data.notices.slice(0, 4).map((n) => (
            <div key={n.id} className="pb-3 border-b border-slate-100 last:border-0">
              <p className="text-xs text-slate-400">{n.date}</p>
              <p className="text-sm font-bold text-slate-900">{n.title}</p>
              <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 3. Simulated Online Donation Page with Auto Receipt
export const OnlineDonationPage: React.FC = () => {
  const { data, updateData, lang, logActivity } = useMadrasaStore();
  const [form, setForm] = useState({
    donorName: '',
    phone: '',
    fund: 'zakat' as FundType,
    amount: 2000,
    method: 'bkash' as 'bkash' | 'nagad' | 'bank',
    note: '',
  });
  const [receipt, setReceipt] = useState<{
    receiptNo: string;
    donorName: string;
    phone: string;
    fund: FundType;
    amount: number;
    method: string;
    date: string;
  } | null>(null);

  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.donorName.trim() || Number(form.amount) <= 0) return;
    const receiptNo = `DON-2026-${String(data.ledger.length + 1).padStart(4, '0')}`;
    const amt = Number(form.amount);
    updateData((p) => ({
      ...p,
      ledger: [
        {
          id: uid('lg'),
          voucherNo: receiptNo,
          date: todayISO(),
          type: 'income',
          fund: form.fund,
          category: `অনলাইন ${FUND_LABELS[form.fund].bn}`,
          description: `অনলাইন দান (${form.method.toUpperCase()}) — ${form.donorName} ${form.note}`,
          amount: amt,
          paymentMethod: form.method,
          donorName: form.donorName,
        },
        ...p.ledger,
      ],
      donors: [
        {
          id: uid('dn'),
          name: form.donorName,
          phone: form.phone,
          address: 'অনলাইন দাতা',
          fundPreference: form.fund,
          totalDonated: amt,
          lastDonationDate: todayISO(),
          monthlyCommitment: 0,
        },
        ...p.donors,
      ],
    }));
    logActivity(`অনলাইন দান প্রাপ্তি: ${form.donorName} — ৳${amt} (${FUND_LABELS[form.fund].bn})`, 'অনলাইন দান');
    setReceipt({ receiptNo, donorName: form.donorName, phone: form.phone, fund: form.fund, amount: amt, method: form.method, date: todayISO() });
    setForm({ ...form, donorName: '', phone: '', note: '' });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="অনলাইন দান, যাকাত ও লিল্লাহ ফান্ড" subtitle="তহবিল নির্বাচন করুন এবং সাথে সাথে স্বয়ংক্রিয় রসিদ গ্রহণ করুন (সিমুলেটেড পেমেন্ট)" />
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleDonate} className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-emerald-900 font-bold">
            <HeartHandshake className="w-5 h-5" /> আপনার দান একটি এতিমের ভবিষ্যৎ গড়তে পারে
          </div>
          <div className="flex flex-wrap gap-2">
            {([1000, 2000, 5000, 10000] as const).map((amt) => (
              <button key={amt} type="button" onClick={() => setForm({ ...form, amount: amt })} className={`px-3.5 py-2 text-xs font-bold rounded-lg border cursor-pointer ${form.amount === amt ? 'bg-emerald-900 text-white border-emerald-900' : 'bg-white border-slate-200 text-slate-700'}`}>
                {formatTaka(amt, lang)}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>দাতার নাম *</label><input required className={inputCls} value={form.donorName} onChange={(e) => setForm({ ...form, donorName: e.target.value })} /></div>
            <div><label className={labelCls}>মোবাইল নম্বর</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div>
              <label className={labelCls}>তহবিল নির্বাচন করুন</label>
              <select className={inputCls} value={form.fund} onChange={(e) => setForm({ ...form, fund: e.target.value as FundType })}>
                {(['zakat', 'lillah', 'orphan', 'general', 'mosque'] as FundType[]).map((f) => <option key={f} value={f}>{FUND_LABELS[f].bn}</option>)}
              </select>
            </div>
            <div><label className={labelCls}>পরিমাণ (৳)</label><input type="number" required className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} /></div>
            <div>
              <label className={labelCls}>পেমেন্ট মাধ্যম (সিমুলেটেড)</label>
              <select className={inputCls} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as typeof form.method })}>
                <option value="bkash">বিকাশ (bKash)</option><option value="nagad">নগদ (Nagad)</option><option value="bank">ব্যাংক / কার্ড</option>
              </select>
            </div>
            <div><label className={labelCls}>দোয়ার অনুরোধ / মন্তব্য</label><input className={inputCls} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
          </div>
          <button type="submit" className={`${btnPrimary} w-full py-3`}>দান সম্পন্ন ও রসিদ তৈরি করুন</button>
        </form>

        <div className="lg:col-span-6">
          {receipt ? (
            <div className="print-surface bg-white border-2 border-emerald-900 rounded-2xl p-6 space-y-4">
              <div className="text-center border-b border-slate-200 pb-3">
                <p className="font-arabic text-base text-emerald-900">جَزَاكَ اللَّهُ خَيْرًا</p>
                <h3 className="text-lg font-bold text-slate-900">{data.settings.nameBn}</h3>
                <p className="text-xs font-semibold text-emerald-800">স্বয়ংক্রিয় দান প্রাপ্তি রসিদ</p>
              </div>
              <div className="text-sm space-y-1.5">
                <p>রসিদ নং: <strong className="font-mono">{receipt.receiptNo}</strong></p>
                <p>তারিখ: <strong>{receipt.date}</strong></p>
                <p>দাতার নাম: <strong>{receipt.donorName}</strong></p>
                <p>তহবিল: <strong>{FUND_LABELS[receipt.fund].bn}</strong></p>
                <p>মাধ্যম: <strong className="uppercase">{receipt.method}</strong></p>
                <p className="text-lg font-bold text-emerald-900 pt-2 border-t border-slate-200">মোট প্রাপ্তি: {formatTaka(receipt.amount, lang)}</p>
              </div>
              <button type="button" onClick={printPage} className={`${btnSecondary} no-print`}><Printer className="w-4 h-4" /> রসিদ প্রিন্ট করুন</button>
            </div>
          ) : (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-8 text-center text-sm text-emerald-900">
              বাম পাশের ফরম পূরণ করে দান নিশ্চিত করলে এখানে সাথে সাথে স্বয়ংক্রিয় প্রিন্টযোগ্য রসিদ তৈরি হবে এবং হিসাবের লেজারে যুক্ত হবে।
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 4. Holiday Calendar & Leave Summary
export const HolidaysPage: React.FC = () => {
  const { data, updateData } = useMadrasaStore();
  const [form, setForm] = useState({ date: todayISO(), title: '', type: 'islamic' as 'islamic' | 'national' | 'madrasa' });

  return (
    <div className="space-y-5">
      <PrintHeader title="বার্ষিক ছুটির তালিকা ও ক্যালেন্ডার" />
      <PageHeader title="ছুটির ক্যালেন্ডার ও ছুটি ব্যবস্থাপনা" subtitle="ছুটির দিনগুলোতে হাজিরা স্বয়ংক্রিয়ভাবে ছুটির দিন হিসেবে চিহ্নিত হয়" showPrint />
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!form.title.trim()) return;
        updateData((p) => ({ ...p, holidays: [{ id: uid('hd'), ...form }, ...p.holidays] }));
        setForm({ ...form, title: '' });
      }} className="no-print bg-white border border-slate-200 rounded-xl p-4 grid sm:grid-cols-4 gap-3">
        <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <input required className={inputCls} placeholder="ছুটির বিবরণ" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as typeof form.type })}>
          <option value="islamic">ইসলামিক ছুটি</option><option value="national">জাতীয় ছুটি</option><option value="madrasa">মাদ্রাসা ছুটি</option>
        </select>
        <button type="submit" className={btnPrimary}><Plus className="w-4 h-4" /> ছুটি যোগ</button>
      </form>
      <div className="print-surface bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {data.holidays.map((hd) => (
          <div key={hd.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono text-emerald-800 font-semibold">{hd.date}</p>
              <p className="text-sm font-bold text-slate-900">{hd.title}</p>
              <p className="text-xs text-slate-500">{hd.type === 'islamic' ? 'ইসলামিক' : hd.type === 'national' ? 'জাতীয়' : 'মাদ্রাসা'}</p>
            </div>
            <button type="button" onClick={() => updateData((p) => ({ ...p, holidays: p.holidays.filter((x) => x.id !== hd.id) }))} className="no-print text-slate-400 hover:text-rose-700 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

// 5. User Activity Log
export const ActivityLogPage: React.FC = () => {
  const { data } = useMadrasaStore();
  const [filter, setFilter] = useState('');
  const logs = data.activityLogs.filter(
    (l) => l.action.toLowerCase().includes(filter.toLowerCase()) || l.module.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <PrintHeader title="ব্যবহারকারী অ্যাক্টিভিটি লগ" />
      <PageHeader title="ইউজার অ্যাক্টিভিটি লগ" subtitle="সিস্টেমে সম্পন্ন সকল গুরুত্বপূর্ণ পরিবর্তনের অডিট ইতিহাস" showPrint />
      <div className="no-print max-w-sm">
        <input className={inputCls} placeholder="মডিউল বা কাজ দিয়ে খুঁজুন..." value={filter} onChange={(e) => setFilter(e.target.value)} />
      </div>
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
            <th className="py-3 px-4">সময়</th><th className="py-3 px-4">ব্যবহারকারী</th><th className="py-3 px-4">মডিউল</th><th className="py-3 px-4">কার্যক্রম</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="py-3 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">{l.timestamp}</td>
                <td className="py-3 px-4 font-semibold text-xs">{l.user}</td>
                <td className="py-3 px-4 text-xs text-emerald-800 font-medium">{l.module}</td>
                <td className="py-3 px-4 text-xs text-slate-700">{l.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
