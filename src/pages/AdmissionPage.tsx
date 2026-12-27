import React, { useState } from 'react';
import { Plus, Printer, CheckCircle2, Trash2 } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { DEPT_LABELS } from '../i18n';
import { formatTaka, todayISO, uid, printPage, formatNum } from '../utils/format';
import type { AdmissionRecord, DepartmentId, StudentCategory, StudentType } from '../types';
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

export const AdmissionPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [formOpen, setFormOpen] = useState(false);
  const [receipt, setReceipt] = useState<AdmissionRecord | null>(null);

  const [form, setForm] = useState({
    studentNameBn: '',
    studentNameEn: '',
    fatherName: '',
    guardianPhone: '',
    address: '',
    departmentId: 'nurani' as DepartmentId,
    classId: data.classes[0]?.id || '',
    studentType: 'residential' as StudentType,
    category: 'general' as StudentCategory,
    admissionFee: 1500,
    paidAmount: 1500,
    examScore: 80,
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentNameBn.trim()) return;
    const nextNo = `ADM-2026-${String(data.admissions.length + 1).padStart(3, '0')}`;
    const rec: AdmissionRecord = {
      id: uid('adm'),
      formNo: nextNo,
      studentNameBn: form.studentNameBn.trim(),
      studentNameEn: form.studentNameEn.trim() || form.studentNameBn.trim(),
      fatherName: form.fatherName.trim(),
      guardianPhone: form.guardianPhone.trim(),
      address: form.address.trim(),
      departmentId: form.departmentId,
      classId: form.classId,
      studentType: form.studentType,
      category: form.category,
      admissionFee: form.category === 'orphan' ? 0 : Number(form.admissionFee) || 0,
      paidAmount: form.category === 'orphan' ? 0 : Number(form.paidAmount) || 0,
      status: 'pending',
      date: todayISO(),
      examScore: Number(form.examScore) || undefined,
    };
    updateData((prev) => ({
      ...prev,
      admissions: [rec, ...prev.admissions],
    }));
    setFormOpen(false);
    setReceipt(rec);
  };

  const handleAdmit = (rec: AdmissionRecord) => {
    if (rec.status === 'admitted') return;
    const cls = data.classes.find((c) => c.id === rec.classId);
    const newRoll = String(100 + data.students.length + 1);
    const stuId = uid('stu');

    updateData((prev) => ({
      ...prev,
      admissions: prev.admissions.map((a) =>
        a.id === rec.id ? { ...a, status: 'admitted', studentId: stuId } : a
      ),
      students: [
        {
          id: stuId,
          roll: newRoll,
          regNo: `NU-2026-${newRoll}`,
          nameBn: rec.studentNameBn,
          nameEn: rec.studentNameEn,
          fatherName: rec.fatherName,
          motherName: '-',
          guardianName: rec.fatherName,
          guardianPhone: rec.guardianPhone,
          guardianRelation: 'পিতা',
          dob: '2014-01-01',
          bloodGroup: 'O+',
          address: rec.address,
          departmentId: rec.departmentId,
          classId: rec.classId,
          studentType: rec.studentType,
          category: rec.category,
          monthlyFee: rec.category === 'orphan' ? 0 : cls?.monthlyFee || 800,
          mealFee:
            rec.category === 'orphan' || rec.studentType === 'non_residential'
              ? 0
              : cls?.mealFee || 2000,
          admissionDate: todayISO(),
          status: 'active',
          monthlyDue: 0,
        },
        ...prev.students,
      ],
      ledger:
        rec.paidAmount > 0
          ? [
              {
                id: uid('lg'),
                voucherNo: `VCH-${prev.ledger.length + 1}`,
                date: todayISO(),
                type: 'income',
                fund: 'general',
                category: 'ভর্তি ফি',
                description: `ভর্তি ফি — ${rec.studentNameBn} (${rec.formNo})`,
                amount: rec.paidAmount,
                paymentMethod: 'cash',
              },
              ...prev.ledger,
            ]
          : prev.ledger,
    }));
  };

  const classMap = Object.fromEntries(data.classes.map((c) => [c.id, c.nameBn]));

  return (
    <div>
      <PrintHeader title="ভর্তি আবেদন ও ফলাফল তালিকা" />
      <PageHeader
        title="ভর্তি ব্যবস্থাপনা"
        subtitle="আবাসিক/অনাবাসিক ও এতিম/অসচ্ছল কোটায় ভর্তি আবেদন, চূড়ান্ত ভর্তি ও রসিদ প্রিন্ট"
        showPrint
        actions={
          <button type="button" onClick={() => setFormOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" /> নতুন ভর্তি ফরম
          </button>
        }
      />

      {/* Summary strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">মোট আবেদন</p>
          <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
            {formatNum(data.admissions.length, lang)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">চূড়ান্ত ভর্তি</p>
          <p className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
            {formatNum(data.admissions.filter((a) => a.status === 'admitted').length, lang)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">অপেক্ষমাণ</p>
          <p className="text-xl font-bold text-amber-700 tabular-nums mt-0.5">
            {formatNum(data.admissions.filter((a) => a.status !== 'admitted').length, lang)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">ভর্তি ফি আদায়</p>
          <p className="text-xl font-bold text-emerald-800 tabular-nums mt-0.5">
            {formatTaka(
              data.admissions.reduce((sum, a) => sum + a.paidAmount, 0),
              lang
            )}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">ফরম নং</th>
                <th className="py-3 px-4">শিক্ষার্থীর নাম</th>
                <th className="py-3 px-4">বিভাগ ও জামাত</th>
                <th className="py-3 px-4">ধরন ও কোটা</th>
                <th className="py-3 px-4 text-right">ভর্তি ফি / জমা</th>
                <th className="py-3 px-4">অবস্থা</th>
                <th className="py-3 px-4 text-right no-print">কার্যক্রম</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.admissions.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">{rec.formNo}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{rec.studentNameBn}</p>
                    <p className="text-xs text-slate-500">
                      পিতা: {rec.fatherName} · {rec.guardianPhone}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="text-slate-800 font-medium">{classMap[rec.classId] || '-'}</p>
                    <p className="text-slate-400">{DEPT_LABELS[rec.departmentId][lang]}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {rec.studentType === 'residential' ? 'আবাসিক' : 'অনাবাসিক'} ·{' '}
                    {rec.category === 'orphan'
                      ? 'এতিম'
                      : rec.category === 'poor'
                        ? 'অসচ্ছল'
                        : 'সাধারণ'}
                  </td>
                  <td className="py-3 px-4 text-right text-xs tabular-nums whitespace-nowrap">
                    <p className="font-semibold text-slate-900">
                      {formatTaka(rec.paidAmount, lang)}
                    </p>
                    <p className="text-slate-400">মোট: {formatTaka(rec.admissionFee, lang)}</p>
                  </td>
                  <td className="py-3 px-4">
                    <StatusLabel
                      tone={
                        rec.status === 'admitted'
                          ? 'green'
                          : rec.status === 'approved'
                            ? 'blue'
                            : 'amber'
                      }
                    >
                      {rec.status === 'admitted'
                        ? 'ভর্তি সম্পন্ন'
                        : rec.status === 'approved'
                          ? 'অনুমোদিত'
                          : 'অপেক্ষমাণ'}
                    </StatusLabel>
                  </td>
                  <td className="py-3 px-4 text-right no-print whitespace-nowrap space-x-1">
                    {rec.status !== 'admitted' && (
                      <button
                        type="button"
                        onClick={() => handleAdmit(rec)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> ভর্তি নিশ্চিত
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setReceipt(rec)}
                      className="p-1.5 text-slate-600 hover:text-emerald-800 hover:bg-slate-100 rounded-lg cursor-pointer"
                      title="ভর্তি রসিদ"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          admissions: prev.admissions.filter((a) => a.id !== rec.id),
                        }))
                      }
                      className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="মুছুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admission Form Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="নতুন শিক্ষার্থী ভর্তি ফরম"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>শিক্ষার্থীর নাম (বাংলা) *</label>
              <input
                required
                className={inputCls}
                value={form.studentNameBn}
                onChange={(e) => setForm({ ...form, studentNameBn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>ইংরেজি নাম</label>
              <input
                className={inputCls}
                value={form.studentNameEn}
                onChange={(e) => setForm({ ...form, studentNameEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>পিতা / অভিভাবকের নাম *</label>
              <input
                required
                className={inputCls}
                value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>মোবাইল নম্বর *</label>
              <input
                required
                className={inputCls}
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <label className={labelCls}>বিভাগ</label>
              <select
                className={inputCls}
                value={form.departmentId}
                onChange={(e) => {
                  const deptId = e.target.value as DepartmentId;
                  const firstCls = data.classes.find((c) => c.departmentId === deptId);
                  setForm({ ...form, departmentId: deptId, classId: firstCls?.id || form.classId });
                }}
              >
                {data.departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nameBn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>ক্লাস / জামাত</label>
              <select
                className={inputCls}
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
              >
                {data.classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameBn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>আবাসিক ধরন</label>
              <select
                className={inputCls}
                value={form.studentType}
                onChange={(e) => setForm({ ...form, studentType: e.target.value as StudentType })}
              >
                <option value="residential">আবাসিক (লিল্লাহ/বোর্ডিং)</option>
                <option value="non_residential">অনাবাসিক</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>কোটা / ক্যাটাগরি</label>
              <select
                className={inputCls}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as StudentCategory })}
              >
                <option value="general">সাধারণ</option>
                <option value="poor">অসচ্ছল / গরিব</option>
                <option value="orphan">এতিম (সম্পূর্ণ ফ্রি)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>ভর্তি ফি (৳)</label>
              <input
                type="number"
                className={inputCls}
                disabled={form.category === 'orphan'}
                value={form.category === 'orphan' ? 0 : form.admissionFee}
                onChange={(e) => setForm({ ...form, admissionFee: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>পরিশোধিত টাকা (৳)</label>
              <input
                type="number"
                className={inputCls}
                disabled={form.category === 'orphan'}
                value={form.category === 'orphan' ? 0 : form.paidAmount}
                onChange={(e) => setForm({ ...form, paidAmount: Number(e.target.value) })}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>ঠিকানা</label>
            <input
              className={inputCls}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondary}>
              বাতিল
            </button>
            <button type="submit" className={btnPrimary}>
              আবেদন সংরক্ষণ ও রসিদ তৈরি
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Admission Receipt */}
      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="ভর্তি রসিদ (প্রিন্টযোগ্য)"
      >
        {receipt && (
          <div className="space-y-4">
            <div className="border-2 border-emerald-900 rounded-xl p-6 bg-white">
              <div className="text-center border-b border-slate-200 pb-3 mb-4">
                <p className="font-arabic text-base text-emerald-900">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                <h3 className="text-lg font-bold text-slate-900">{data.settings.nameBn}</h3>
                <p className="text-xs text-slate-500">
                  {data.settings.addressBn} · {data.settings.phone}
                </p>
                <p className="mt-2 text-xs font-bold text-emerald-900 uppercase tracking-wide">
                  ভর্তি আবেদন ও ফি রসিদ
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <p><span className="text-slate-500">ফরম নং:</span> <strong className="font-mono">{receipt.formNo}</strong></p>
                <p><span className="text-slate-500">তারিখ:</span> <strong>{receipt.date}</strong></p>
                <p><span className="text-slate-500">শিক্ষার্থী:</span> <strong>{receipt.studentNameBn}</strong></p>
                <p><span className="text-slate-500">পিতা:</span> <strong>{receipt.fatherName}</strong></p>
                <p><span className="text-slate-500">বিভাগ:</span> <strong>{DEPT_LABELS[receipt.departmentId].bn}</strong></p>
                <p><span className="text-slate-500">জামাত:</span> <strong>{classMap[receipt.classId] || '-'}</strong></p>
                <p><span className="text-slate-500">ধরন:</span> <strong>{receipt.studentType === 'residential' ? 'আবাসিক' : 'অনাবাসিক'}</strong></p>
                <p><span className="text-slate-500">কোটা:</span> <strong>{receipt.category === 'orphan' ? 'এতিম' : receipt.category === 'poor' ? 'অসচ্ছল' : 'সাধারণ'}</strong></p>
                <p><span className="text-slate-500">ভর্তি ফি:</span> <strong className="tabular-nums">{formatTaka(receipt.admissionFee, lang)}</strong></p>
                <p><span className="text-slate-500">পরিশোধিত:</span> <strong className="text-emerald-800 tabular-nums">{formatTaka(receipt.paidAmount, lang)}</strong></p>
              </div>
              <div className="mt-8 pt-4 border-t border-slate-200 flex justify-between text-xs text-slate-600">
                <span>অভিভাবকের স্বাক্ষর</span>
                <span>ভর্তি কমিটির স্বাক্ষর ও সিল</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => setReceipt(null)} className={btnSecondary}>
                বন্ধ করুন
              </button>
              <button type="button" onClick={printPage} className={btnPrimary}>
                <Printer className="w-4 h-4" /> রসিদ প্রিন্ট করুন
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
