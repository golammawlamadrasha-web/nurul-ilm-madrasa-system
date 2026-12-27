import React, { useMemo, useState } from 'react';
import { Plus, Printer, FileText, MailWarning, Award, Check, X } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { FUND_LABELS } from '../i18n';
import { formatNum, formatTaka, todayISO, currentMonthISO, uid, printPage } from '../utils/format';
import type { FeePayment, FundType, ScholarshipRecord, Student } from '../types';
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

const FEE_TYPES = {
  tuition: 'মাসিক বেতন',
  meal: 'খানা / বোর্ডিং ফি',
  admission: 'ভর্তি ফি',
  exam: 'পরীক্ষা ফি',
  chanda: 'চাঁদা / অনুদান',
  other: 'অন্যান্য',
};

const SCHOLARSHIP_TYPES: Record<ScholarshipRecord['type'], string> = {
  orphan_full: 'এতিম পূর্ণ ফ্রি',
  poor_half: 'দরিদ্র অর্ধ-ফ্রি',
  merit: 'মেধা বৃত্তি',
};

export const FeesPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [tab, setTab] = useState<'payments' | 'dues' | 'structure' | 'scholarships'>('payments');
  const [collectOpen, setCollectOpen] = useState(false);
  const [scholarshipModal, setScholarshipModal] = useState(false);
  const [receipt, setReceipt] = useState<FeePayment | null>(null);
  const [statementStudentId, setStatementStudentId] = useState<string | null>(null);
  const [demandStudent, setDemandStudent] = useState<Student | null>(null);

  const [form, setForm] = useState({
    studentId: data.students[0]?.id || '',
    month: currentMonthISO(),
    feeType: 'tuition' as FeePayment['feeType'],
    amount: 1000,
    discount: 0,
    lateFine: 0,
    fund: 'general' as FundType,
    paymentMethod: 'cash' as FeePayment['paymentMethod'],
    note: '',
  });

  const [schForm, setSchForm] = useState({
    studentId: data.students[0]?.id || '',
    type: 'poor_half' as ScholarshipRecord['type'],
    discountAmount: 500,
    reason: '',
  });

  const classMap = useMemo(
    () => Object.fromEntries(data.classes.map((c) => [c.id, c.nameBn])),
    [data.classes]
  );

  const totalCollected = data.feePayments.reduce((s, p) => s + p.amount, 0);
  const totalDues = data.students.reduce((s, st) => s + (st.monthlyDue || 0), 0);

  const classWiseDues = useMemo(() => {
    return data.classes
      .map((c) => {
        const stu = data.students.filter((s) => s.classId === c.id && s.monthlyDue > 0);
        return {
          className: c.nameBn,
          count: stu.length,
          total: stu.reduce((sum, s) => sum + s.monthlyDue, 0),
        };
      })
      .filter((x) => x.total > 0);
  }, [data.classes, data.students]);

  const handleCollect = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = data.students.find((s) => s.id === form.studentId);
    if (!stu) return;
    const baseDueReduction = Math.max(0, Number(form.amount) - Number(form.discount || 0));
    const fine = Math.max(0, Number(form.lateFine || 0));
    const netAmount = baseDueReduction + fine;
    const payment: FeePayment = {
      id: uid('fp'),
      receiptNo: `RCP-2026-${1001 + data.feePayments.length}`,
      date: todayISO(),
      studentId: form.studentId,
      month: form.month,
      feeType: form.feeType,
      amount: netAmount,
      discount: Number(form.discount) || 0,
      lateFine: fine,
      fund: form.fund,
      paymentMethod: form.paymentMethod,
      collectedBy: 'হিসাব শাখা',
      note: form.note,
    };

    updateData((prev) => ({
      ...prev,
      feePayments: [payment, ...prev.feePayments],
      students: prev.students.map((s) =>
        s.id === stu.id ? { ...s, monthlyDue: Math.max(0, s.monthlyDue - baseDueReduction) } : s
      ),
      ledger: [
        {
          id: uid('lg'),
          voucherNo: `VCH-${prev.ledger.length + 1}`,
          date: todayISO(),
          type: 'income',
          fund: form.fund,
          category: FEE_TYPES[form.feeType],
          description: `${FEE_TYPES[form.feeType]} — ${stu.nameBn} (রোল: ${stu.roll})${fine > 0 ? ` [বিলম্ব জরিমানা: ৳${fine}]` : ''}`,
          amount: netAmount,
          paymentMethod: form.paymentMethod,
        },
        ...prev.ledger,
      ],
    }));
    setCollectOpen(false);
    setReceipt(payment);
  };

  const handleAddScholarship = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schForm.studentId || !schForm.reason.trim()) return;
    updateData((prev) => ({
      ...prev,
      scholarships: [
        {
          id: uid('sch'),
          studentId: schForm.studentId,
          type: schForm.type,
          discountAmount: Number(schForm.discountAmount) || 0,
          reason: schForm.reason.trim(),
          status: 'pending',
          date: todayISO(),
        },
        ...(prev.scholarships || []),
      ],
    }));
    setSchForm({ studentId: data.students[0]?.id || '', type: 'poor_half', discountAmount: 500, reason: '' });
    setScholarshipModal(false);
  };

  const updateScholarshipStatus = (id: string, status: 'approved' | 'rejected') => {
    updateData((prev) => {
      const target = (prev.scholarships || []).find((x) => x.id === id);
      return {
        ...prev,
        scholarships: (prev.scholarships || []).map((x) => (x.id === id ? { ...x, status } : x)),
        students:
          status === 'approved' && target
            ? prev.students.map((s) =>
                s.id === target.studentId
                  ? { ...s, monthlyFee: Math.max(0, s.monthlyFee - target.discountAmount) }
                  : s
              )
            : prev.students,
      };
    });
  };

  return (
    <div>
      <PrintHeader title="ফি আদায়, বকেয়া ও বৃত্তি তালিকা" />
      <PageHeader
        title="ফি আদায় ও বকেয়া ব্যবস্থাপনা"
        subtitle="মাসিক বেতন, বিলম্ব জরিমানা, বৃত্তি/ফ্রি-ছাত্র অনুমোদন, তাগাদাপত্র ও ছাত্র স্টেটমেন্ট"
        showPrint
        actions={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setScholarshipModal(true)} className={btnSecondary}>
              <Award className="w-4 h-4 text-amber-700" /> বৃত্তি আবেদন
            </button>
            <button
              type="button"
              onClick={() => {
                const firstDue = data.students.find((s) => s.monthlyDue > 0) || data.students[0];
                if (firstDue) {
                  setForm((f) => ({
                    ...f,
                    studentId: firstDue.id,
                    amount: firstDue.monthlyDue || firstDue.monthlyFee || 1000,
                    discount: 0,
                    lateFine: 0,
                  }));
                }
                setCollectOpen(true);
              }}
              className={btnPrimary}
            >
              <Plus className="w-4 h-4" /> ফি আদায় করুন
            </button>
          </div>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">মোট আদায়</p>
          <p className="text-xl font-bold text-emerald-800 tabular-nums">{formatTaka(totalCollected, lang)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">মোট বকেয়া</p>
          <p className="text-xl font-bold text-rose-700 tabular-nums">{formatTaka(totalDues, lang)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">বকেয়া শিক্ষার্থী</p>
          <p className="text-xl font-bold text-amber-700 tabular-nums">
            {formatNum(data.students.filter((s) => s.monthlyDue > 0).length, lang)} জন
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">অনুমোদিত বৃত্তি</p>
          <p className="text-xl font-bold text-sky-700 tabular-nums">
            {formatNum((data.scholarships || []).filter((x) => x.status === 'approved').length, lang)} জন
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-print flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1 mb-4 w-fit">
        {[
          { k: 'payments', label: 'আদায়ের রসিদসমূহ' },
          { k: 'dues', label: 'বকেয়া ও তাগাদাপত্র' },
          { k: 'scholarships', label: `বৃত্তি / ফ্রি-ছাত্র (${formatNum((data.scholarships || []).length, lang)})` },
          { k: 'structure', label: 'ফি কাঠামো' },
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

      {tab === 'payments' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">রসিদ নং</th>
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4">শিক্ষার্থী</th>
                  <th className="py-3 px-4">খাত ও ফান্ড</th>
                  <th className="py-3 px-4">মাধ্যম</th>
                  <th className="py-3 px-4 text-right">পরিমাণ</th>
                  <th className="py-3 px-4 text-right no-print">প্রিন্ট</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.feePayments.map((fp) => {
                  const stu = data.students.find((s) => s.id === fp.studentId);
                  return (
                    <tr key={fp.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-700">{fp.receiptNo}</td>
                      <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{fp.date}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900 text-sm">{stu?.nameBn || '-'}</p>
                        <p className="text-xs text-slate-400">রোল: {stu?.roll || '-'}</p>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <p className="text-slate-800">{FEE_TYPES[fp.feeType]}</p>
                        <p className="text-slate-400">
                          {FUND_LABELS[fp.fund][lang]}
                          {fp.lateFine ? ` · জরিমানা: ${formatTaka(fp.lateFine, lang)}` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs uppercase text-slate-600">{fp.paymentMethod}</td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-800 tabular-nums text-xs sm:text-sm">
                        {formatTaka(fp.amount, lang)}
                      </td>
                      <td className="py-3 px-4 text-right no-print whitespace-nowrap space-x-1">
                        <button
                          type="button"
                          onClick={() => setReceipt(fp)}
                          className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                          title="রসিদ প্রিন্ট"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        {stu && (
                          <button
                            type="button"
                            onClick={() => setStatementStudentId(stu.id)}
                            className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer"
                            title="ছাত্র স্টেটমেন্ট"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'dues' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {classWiseDues.map((cd) => (
              <div key={cd.className} className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-slate-600 truncate">{cd.className}</p>
                <p className="text-lg font-bold text-rose-700 tabular-nums mt-1">{formatTaka(cd.total, lang)}</p>
                <p className="text-[11px] text-slate-400">{formatNum(cd.count, lang)} জন বকেয়া</p>
              </div>
            ))}
          </div>
          <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                    <th className="py-3 px-4">ক্রম</th>
                    <th className="py-3 px-4">রোল</th>
                    <th className="py-3 px-4">শিক্ষার্থীর নাম</th>
                    <th className="py-3 px-4">জামাত</th>
                    <th className="py-3 px-4">অভিভাবক ফোন</th>
                    <th className="py-3 px-4 text-right">বকেয়া টাকা</th>
                    <th className="py-3 px-4 text-right no-print">পদক্ষেপ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.students
                    .filter((s) => s.monthlyDue > 0)
                    .map((s, idx) => (
                      <tr key={s.id}>
                        <td className="py-3 px-4 text-xs text-slate-400 tabular-nums">{formatNum(idx + 1, lang)}</td>
                        <td className="py-3 px-4 font-mono text-xs">{s.roll}</td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{s.nameBn}</td>
                        <td className="py-3 px-4 text-xs text-slate-600">{classMap[s.classId]}</td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-600">{s.guardianPhone}</td>
                        <td className="py-3 px-4 text-right font-bold text-rose-700 tabular-nums">
                          {formatTaka(s.monthlyDue, lang)}
                        </td>
                        <td className="py-3 px-4 text-right no-print whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => setDemandStudent(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-lg cursor-pointer"
                            title="তাগাদাপত্র প্রিন্ট"
                          >
                            <MailWarning className="w-3.5 h-3.5" /> তাগাদাপত্র
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setForm((f) => ({ ...f, studentId: s.id, amount: s.monthlyDue, discount: 0, lateFine: 0 }));
                              setCollectOpen(true);
                            }}
                            className="px-3 py-1 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                          >
                            আদায়
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 border-t border-slate-200 font-bold text-sm">
                    <td colSpan={5} className="py-3 px-4 text-right">সর্বমোট বকেয়া:</td>
                    <td className="py-3 px-4 text-right text-rose-700 tabular-nums">{formatTaka(totalDues, lang)}</td>
                    <td className="no-print" />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'scholarships' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4">শিক্ষার্থী</th>
                  <th className="py-3 px-4">ধরন</th>
                  <th className="py-3 px-4">কারণ</th>
                  <th className="py-3 px-4 text-right">মাসিক ছাড়</th>
                  <th className="py-3 px-4">অবস্থা</th>
                  <th className="py-3 px-4 text-right no-print">অনুমোদন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data.scholarships || []).map((sc) => {
                  const stu = data.students.find((s) => s.id === sc.studentId);
                  return (
                    <tr key={sc.id}>
                      <td className="py-3 px-4 text-xs tabular-nums text-slate-500">{sc.date}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{stu?.nameBn || '-'}</td>
                      <td className="py-3 px-4 text-xs text-slate-700">{SCHOLARSHIP_TYPES[sc.type]}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{sc.reason}</td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-800 tabular-nums">
                        {formatTaka(sc.discountAmount, lang)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusLabel
                          tone={
                            sc.status === 'approved'
                              ? 'green'
                              : sc.status === 'rejected'
                                ? 'red'
                                : 'amber'
                          }
                        >
                          {sc.status === 'approved'
                            ? 'অনুমোদিত'
                            : sc.status === 'rejected'
                              ? 'বাতিল'
                              : 'অপেক্ষমান'}
                        </StatusLabel>
                      </td>
                      <td className="py-3 px-4 text-right no-print whitespace-nowrap space-x-1">
                        {sc.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateScholarshipStatus(sc.id, 'approved')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded-lg cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" /> অনুমোদন
                            </button>
                            <button
                              type="button"
                              onClick={() => updateScholarshipStatus(sc.id, 'rejected')}
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" /> বাতিল
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'structure' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">ক্লাস / জামাত</th>
                  <th className="py-3 px-4 text-right">ভর্তি ফি</th>
                  <th className="py-3 px-4 text-right">মাসিক বেতন</th>
                  <th className="py-3 px-4 text-right">খানা ফি</th>
                  <th className="py-3 px-4 text-right">হোস্টেল ফি</th>
                  <th className="py-3 px-4 text-right">পরীক্ষা ফি</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.feeStructures.map((fs) => (
                  <tr key={fs.id}>
                    <td className="py-3 px-4 font-semibold text-slate-900">{classMap[fs.classId] || fs.classId}</td>
                    <td className="py-3 px-4 text-right tabular-nums text-xs">{formatTaka(fs.admissionFee, lang)}</td>
                    <td className="py-3 px-4 text-right tabular-nums text-xs">{formatTaka(fs.tuitionFee, lang)}</td>
                    <td className="py-3 px-4 text-right tabular-nums text-xs">{formatTaka(fs.mealFee, lang)}</td>
                    <td className="py-3 px-4 text-right tabular-nums text-xs">{formatTaka(fs.hostelFee, lang)}</td>
                    <td className="py-3 px-4 text-right tabular-nums text-xs">{formatTaka(fs.examFee, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Collect Fee Modal */}
      <Modal open={collectOpen} onClose={() => setCollectOpen(false)} title="নতুন ফি আদায় ও রসিদ তৈরি">
        <form onSubmit={handleCollect} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelCls}>শিক্ষার্থী নির্বাচন করুন</label>
              <select
                className={inputCls}
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              >
                {data.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} (রোল: {s.roll}) — বকেয়া: ৳{s.monthlyDue}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>খাত</label>
              <select className={inputCls} value={form.feeType} onChange={(e) => setForm({ ...form, feeType: e.target.value as FeePayment['feeType'] })}>
                {Object.entries(FEE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>মাস</label>
              <input type="month" className={inputCls} value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>মূল ফি (৳)</label>
              <input type="number" required className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>ছাড় (৳)</label>
              <input type="number" className={inputCls} value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>বিলম্ব জরিমানা (৳)</label>
              <input type="number" min={0} className={inputCls} value={form.lateFine} onChange={(e) => setForm({ ...form, lateFine: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>তহবিল / ফান্ড</label>
              <select className={inputCls} value={form.fund} onChange={(e) => setForm({ ...form, fund: e.target.value as FundType })}>
                {(['general', 'lillah', 'zakat', 'orphan', 'mosque'] as FundType[]).map((f) => (
                  <option key={f} value={f}>{FUND_LABELS[f].bn}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>পেমেন্ট মাধ্যম</label>
              <select className={inputCls} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as FeePayment['paymentMethod'] })}>
                <option value="cash">নগদ (Cash)</option>
                <option value="bkash">বিকাশ (bKash)</option>
                <option value="nagad">নগদ অ্যাপ (Nagad)</option>
                <option value="bank">ব্যাংক</option>
              </select>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs flex justify-between font-bold text-emerald-900">
            <span>সর্বমোট প্রদেয়:</span>
            <span className="tabular-nums">
              {formatTaka(Math.max(0, Number(form.amount) - Number(form.discount || 0)) + Math.max(0, Number(form.lateFine || 0)), lang)}
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCollectOpen(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>জমা করুন ও রসিদ দেখুন</button>
          </div>
        </form>
      </Modal>

      {/* Scholarship Modal */}
      <Modal open={scholarshipModal} onClose={() => setScholarshipModal(false)} title="নতুন বৃত্তি / ফ্রি-ছাত্র আবেদন">
        <form onSubmit={handleAddScholarship} className="space-y-4">
          <div>
            <label className={labelCls}>শিক্ষার্থী নির্বাচন</label>
            <select className={inputCls} value={schForm.studentId} onChange={(e) => setSchForm({ ...schForm, studentId: e.target.value })}>
              {data.students.map((s) => (
                <option key={s.id} value={s.id}>{s.nameBn} (বর্তমান ফি: ৳{s.monthlyFee})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>বৃত্তির ধরন</label>
              <select className={inputCls} value={schForm.type} onChange={(e) => setSchForm({ ...schForm, type: e.target.value as ScholarshipRecord['type'] })}>
                {Object.entries(SCHOLARSHIP_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>মাসিক ছাড় (৳)</label>
              <input type="number" min={0} className={inputCls} value={schForm.discountAmount} onChange={(e) => setSchForm({ ...schForm, discountAmount: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className={labelCls}>সুপারিশ / কারণ *</label>
            <input required className={inputCls} placeholder="যেমন: পিতৃহীন ও মেধাবী শিক্ষার্থী" value={schForm.reason} onChange={(e) => setSchForm({ ...schForm, reason: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setScholarshipModal(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>আবেদন সংরক্ষণ</button>
          </div>
        </form>
      </Modal>

      {/* Receipt Print Modal */}
      <Modal open={Boolean(receipt)} onClose={() => setReceipt(null)} title="ফি আদায় রসিদ">
        {receipt && (() => {
          const stu = data.students.find((s) => s.id === receipt.studentId);
          return (
            <div className="space-y-4">
              <div className="border-2 border-emerald-900 rounded-xl p-6 bg-white">
                <div className="text-center border-b border-slate-200 pb-3 mb-4">
                  <p className="font-arabic text-base text-emerald-900">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                  <h3 className="text-lg font-bold text-slate-900">{data.settings.nameBn}</h3>
                  <p className="text-xs text-slate-500">ফি আদায়ের মানি রসিদ</p>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-sm">
                  <p>রসিদ নং: <strong className="font-mono">{receipt.receiptNo}</strong></p>
                  <p>তারিখ: <strong>{receipt.date}</strong></p>
                  <p>শিক্ষার্থী: <strong>{stu?.nameBn}</strong></p>
                  <p>রোল: <strong>{stu?.roll}</strong></p>
                  <p>খাত: <strong>{FEE_TYPES[receipt.feeType]}</strong></p>
                  <p>মাধ্যম: <strong className="uppercase">{receipt.paymentMethod}</strong></p>
                  {receipt.discount > 0 && (
                    <p>ছাড়: <strong className="tabular-nums">{formatTaka(receipt.discount, lang)}</strong></p>
                  )}
                  {(receipt.lateFine || 0) > 0 && (
                    <p>বিলম্ব জরিমানা: <strong className="tabular-nums text-amber-800">{formatTaka(receipt.lateFine || 0, lang)}</strong></p>
                  )}
                  <p className="col-span-2 pt-2 border-t border-slate-200 text-base font-bold text-emerald-900">
                    পরিশোধিত পরিমাণ: <span className="tabular-nums">{formatTaka(receipt.amount, lang)}</span>
                  </p>
                </div>
                <div className="mt-8 flex justify-between text-xs text-slate-500">
                  <span>প্রদানকারী</span>
                  <span>আদায়কারী: {receipt.collectedBy}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2 no-print">
                <button type="button" onClick={() => setReceipt(null)} className={btnSecondary}>বন্ধ</button>
                <button type="button" onClick={printPage} className={btnPrimary}><Printer className="w-4 h-4" /> প্রিন্ট</button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Demand Letter Modal */}
      <Modal open={Boolean(demandStudent)} onClose={() => setDemandStudent(null)} title="বকেয়া ফি তাগাদাপত্র">
        {demandStudent && (
          <div className="space-y-4">
            <div className="border-2 border-slate-800 rounded-xl p-6 bg-white text-sm leading-relaxed space-y-3">
              <div className="text-center border-b border-slate-300 pb-3">
                <p className="font-arabic text-base text-emerald-900">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                <h3 className="text-lg font-bold text-slate-900">{data.settings.nameBn}</h3>
                <p className="text-xs text-slate-600">{data.settings.addressBn} · ফোন: {data.settings.phone}</p>
                <p className="text-xs font-bold text-rose-800 mt-1">বকেয়া ফি পরিশোধের তাগাদাপত্র</p>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>সূত্র: তাগাদা/{demandStudent.roll}/{todayISO().slice(0, 4)}</span>
                <span>তারিখ: {todayISO()}</span>
              </div>
              <p>বরাবর,<br /><strong>{demandStudent.guardianName}</strong><br />অভিভাবক: {demandStudent.nameBn} (রোল: {demandStudent.roll}, জামাত: {classMap[demandStudent.classId]})<br />মোবাইল: {demandStudent.guardianPhone}</p>
              <p>
                আসসালামু আলাইকুম ওয়ারাহমাতুল্লাহ। আপনার অবগতির জন্য জানানো যাচ্ছে যে, মাদ্রাসার হিসাব শাখার তথ্যমতে আপনার সন্তানের মোট{' '}
                <strong className="text-rose-800 tabular-nums">{formatTaka(demandStudent.monthlyDue, lang)}</strong> বকেয়া রয়েছে।
              </p>
              <p>
                আগামী ৭ কার্যদিবসের মধ্যে উক্ত বকেয়া টাকা মাদ্রাসার হিসাব শাখায় পরিশোধ করে রসিদ সংগ্রহ করার জন্য বিনীত অনুরোধ করা হলো।
              </p>
              <div className="pt-8 flex justify-between text-xs font-semibold text-slate-700">
                <span>হিসাবরক্ষক</span>
                <span>মুহতামিম, {data.settings.nameBn}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => setDemandStudent(null)} className={btnSecondary}>বন্ধ</button>
              <button type="button" onClick={printPage} className={btnPrimary}><Printer className="w-4 h-4" /> তাগাদাপত্র প্রিন্ট</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Student Statement Modal */}
      <Modal open={Boolean(statementStudentId)} onClose={() => setStatementStudentId(null)} title="শিক্ষার্থীর ফি স্টেটমেন্ট">
        {statementStudentId && (() => {
          const stu = data.students.find((s) => s.id === statementStudentId);
          const list = data.feePayments.filter((p) => p.studentId === statementStudentId);
          return (
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <p className="font-bold text-slate-900">{stu?.nameBn} (রোল: {stu?.roll})</p>
                <p className="text-xs text-slate-500">বর্তমান বকেয়া: <strong className="text-rose-700">{formatTaka(stu?.monthlyDue || 0, lang)}</strong></p>
              </div>
              <table className="w-full text-xs">
                <thead><tr className="border-b border-slate-200 text-left"><th className="py-2">রসিদ</th><th className="py-2">তারিখ</th><th className="py-2">খাত</th><th className="py-2 text-right">টাকা</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {list.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 font-mono">{p.receiptNo}</td>
                      <td className="py-2">{p.date}</td>
                      <td className="py-2">{FEE_TYPES[p.feeType]}</td>
                      <td className="py-2 text-right font-bold tabular-nums">{formatTaka(p.amount, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-end gap-2 no-print">
                <button type="button" onClick={printPage} className={btnPrimary}><Printer className="w-4 h-4" /> স্টেটমেন্ট প্রিন্ট</button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
};
