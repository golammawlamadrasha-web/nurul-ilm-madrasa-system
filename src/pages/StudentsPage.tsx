import React, { useMemo, useState } from 'react';
import { Plus, Search, QrCode, Eye, Edit2, Trash2, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { DEPT_LABELS } from '../i18n';
import { formatTaka, todayISO, uid, printPage, formatNum } from '../utils/format';
import type { DepartmentId, Student, StudentCategory, StudentType } from '../types';
import {
  PageHeader,
  Modal,
  BrandLogo,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
} from '../components/ui/Shared';

export const StudentsPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<DepartmentId | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | StudentType | 'orphan'>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [profileStudent, setProfileStudent] = useState<Student | null>(null);
  const [idCardStudent, setIdCardStudent] = useState<Student | null>(null);

  const [form, setForm] = useState({
    roll: '',
    nameBn: '',
    nameEn: '',
    fatherName: '',
    motherName: '',
    guardianPhone: '',
    address: '',
    bloodGroup: 'O+',
    dob: '2014-01-01',
    departmentId: 'hifz' as DepartmentId,
    classId: data.classes[0]?.id || '',
    studentType: 'residential' as StudentType,
    category: 'general' as StudentCategory,
    monthlyFee: 1000,
    mealFee: 2200,
    monthlyDue: 0,
  });

  const classMap = useMemo(
    () => Object.fromEntries(data.classes.map((c) => [c.id, c.nameBn])),
    [data.classes]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.students.filter((s) => {
      if (deptFilter !== 'all' && s.departmentId !== deptFilter) return false;
      if (typeFilter === 'orphan' && s.category !== 'orphan') return false;
      if (
        (typeFilter === 'residential' || typeFilter === 'non_residential') &&
        s.studentType !== typeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        s.nameBn.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.roll.toLowerCase().includes(q) ||
        s.regNo.toLowerCase().includes(q) ||
        s.guardianPhone.includes(q)
      );
    });
  }, [data.students, search, deptFilter, typeFilter]);

  const openAdd = () => {
    setEditing(null);
    const nextRoll = String(101 + data.students.length);
    setForm({
      roll: nextRoll,
      nameBn: '',
      nameEn: '',
      fatherName: '',
      motherName: '',
      guardianPhone: '',
      address: '',
      bloodGroup: 'O+',
      dob: '2014-01-01',
      departmentId: 'hifz',
      classId: data.classes.find((c) => c.departmentId === 'hifz')?.id || data.classes[0]?.id || '',
      studentType: 'residential',
      category: 'general',
      monthlyFee: 1000,
      mealFee: 2200,
      monthlyDue: 0,
    });
    setFormOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({
      roll: s.roll,
      nameBn: s.nameBn,
      nameEn: s.nameEn,
      fatherName: s.fatherName,
      motherName: s.motherName,
      guardianPhone: s.guardianPhone,
      address: s.address,
      bloodGroup: s.bloodGroup,
      dob: s.dob,
      departmentId: s.departmentId,
      classId: s.classId,
      studentType: s.studentType,
      category: s.category,
      monthlyFee: s.monthlyFee,
      mealFee: s.mealFee,
      monthlyDue: s.monthlyDue,
    });
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameBn.trim()) return;
    if (editing) {
      updateData((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === editing.id
            ? {
                ...s,
                ...form,
                nameBn: form.nameBn.trim(),
                nameEn: form.nameEn.trim() || form.nameBn.trim(),
                guardianName: form.fatherName.trim(),
              }
            : s
        ),
      }));
    } else {
      const next: Student = {
        id: uid('stu'),
        roll: form.roll || String(101 + data.students.length),
        regNo: `NU-2026-${form.roll || 101 + data.students.length}`,
        nameBn: form.nameBn.trim(),
        nameEn: form.nameEn.trim() || form.nameBn.trim(),
        fatherName: form.fatherName.trim(),
        motherName: form.motherName.trim(),
        guardianName: form.fatherName.trim(),
        guardianPhone: form.guardianPhone.trim(),
        guardianRelation: 'পিতা',
        dob: form.dob,
        bloodGroup: form.bloodGroup,
        address: form.address.trim(),
        departmentId: form.departmentId,
        classId: form.classId,
        studentType: form.studentType,
        category: form.category,
        monthlyFee: Number(form.monthlyFee) || 0,
        mealFee: Number(form.mealFee) || 0,
        admissionDate: todayISO(),
        status: 'active',
        monthlyDue: Number(form.monthlyDue) || 0,
      };
      updateData((prev) => ({ ...prev, students: [next, ...prev.students] }));
    }
    setFormOpen(false);
  };

  return (
    <div>
      <PrintHeader title="শিক্ষার্থী তালিকা" subtitle={`মোট শিক্ষার্থী: ${filtered.length} জন`} />
      <PageHeader
        title="শিক্ষার্থী তালিকা ও আইডি কার্ড"
        subtitle="সার্চ, ফিল্টার, প্রোফাইল, CRUD এবং QR কোডসহ প্রিন্টেবল আইডি কার্ড"
        showPrint
        actions={
          <button type="button" onClick={openAdd} className={btnPrimary}>
            <Plus className="w-4 h-4" /> নতুন শিক্ষার্থী
          </button>
        }
      />

      {/* Search & Filters */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 mb-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম, রোল, রেজি নং বা মোবাইল নম্বর খুঁজুন..."
            className={`${inputCls} pl-9`}
          />
        </div>
        <select
          className={`${inputCls} md:w-44`}
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value as DepartmentId | 'all')}
        >
          <option value="all">সকল বিভাগ</option>
          {data.departments.map((d) => (
            <option key={d.id} value={d.id}>
              {DEPT_LABELS[d.id][lang]}
            </option>
          ))}
        </select>
        <select
          className={`${inputCls} md:w-44`}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | StudentType | 'orphan')}
        >
          <option value="all">সকল ধরন</option>
          <option value="residential">আবাসিক</option>
          <option value="non_residential">অনাবাসিক</option>
          <option value="orphan">এতিম কোটা</option>
        </select>
      </div>

      {/* Table */}
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">রোল / আইডি</th>
                <th className="py-3 px-4">শিক্ষার্থীর নাম</th>
                <th className="py-3 px-4">অভিভাবক ও ফোন</th>
                <th className="py-3 px-4">বিভাগ ও জামাত</th>
                <th className="py-3 px-4">ধরন / কোটা</th>
                <th className="py-3 px-4 text-right">বকেয়া</th>
                <th className="py-3 px-4 text-right no-print">কার্যক্রম</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="font-mono font-semibold text-slate-900 text-xs">{s.roll}</p>
                    <p className="font-mono text-[11px] text-slate-400">{s.regNo}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{s.nameBn}</p>
                    <p className="text-xs text-slate-400">
                      রক্ত: {s.bloodGroup} · {s.nameEn}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="text-slate-800">{s.guardianName}</p>
                    <p className="text-slate-500 font-mono">{s.guardianPhone}</p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="font-medium text-slate-800">{classMap[s.classId] || '-'}</p>
                    <p className="text-slate-400">{DEPT_LABELS[s.departmentId][lang]}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {s.studentType === 'residential' ? 'আবাসিক' : 'অনাবাসিক'} ·{' '}
                    <span
                      className={
                        s.category === 'orphan'
                          ? 'text-emerald-700 font-semibold'
                          : s.category === 'poor'
                            ? 'text-amber-700 font-semibold'
                            : ''
                      }
                    >
                      {s.category === 'orphan'
                        ? 'এতিম'
                        : s.category === 'poor'
                          ? 'অসচ্ছল'
                          : 'সাধারণ'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-xs whitespace-nowrap">
                    <span className={s.monthlyDue > 0 ? 'font-bold text-rose-700' : 'text-emerald-700'}>
                      {s.monthlyDue > 0 ? formatTaka(s.monthlyDue, lang) : 'পরিশোধিত'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right no-print whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setIdCardStudent(s)}
                      className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer"
                      title="QR আইডি কার্ড"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setProfileStudent(s)}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                      title="প্রোফাইল"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className="p-1.5 text-slate-500 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg cursor-pointer"
                      title="সম্পাদনা"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          students: prev.students.filter((item) => item.id !== s.id),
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
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                    কোনো শিক্ষার্থী পাওয়া যায়নি
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between">
          <span>মোট প্রদর্শিত: {formatNum(filtered.length, lang)} জন</span>
          <span>
            মোট বকেয়া:{' '}
            <strong className="text-rose-700 tabular-nums">
              {formatTaka(
                filtered.reduce((sum, s) => sum + s.monthlyDue, 0),
                lang
              )}
            </strong>
          </span>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'শিক্ষার্থীর তথ্য সম্পাদনা' : 'নতুন শিক্ষার্থী যুক্ত করুন'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>নাম (বাংলা) *</label>
              <input required className={inputCls} value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>নাম (ইংরেজি)</label>
              <input className={inputCls} value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>রোল নম্বর *</label>
              <input required className={inputCls} value={form.roll} onChange={(e) => setForm({ ...form, roll: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>পিতার নাম</label>
              <input className={inputCls} value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>মাতার নাম</label>
              <input className={inputCls} value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>অভিভাবকের মোবাইল</label>
              <input className={inputCls} value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>বিভাগ</label>
              <select className={inputCls} value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value as DepartmentId })}>
                {data.departments.map((d) => <option key={d.id} value={d.id}>{d.nameBn}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>ক্লাস / জামাত</label>
              <select className={inputCls} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}>
                {data.classes.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>ধরন</label>
              <select className={inputCls} value={form.studentType} onChange={(e) => setForm({ ...form, studentType: e.target.value as StudentType })}>
                <option value="residential">আবাসিক</option>
                <option value="non_residential">অনাবাসিক</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>কোটা</label>
              <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as StudentCategory })}>
                <option value="general">সাধারণ</option>
                <option value="poor">অসচ্ছল</option>
                <option value="orphan">এতিম</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>মাসিক বেতন (৳)</label>
              <input type="number" className={inputCls} value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>মাসিক খানা ফি (৳)</label>
              <input type="number" className={inputCls} value={form.mealFee} onChange={(e) => setForm({ ...form, mealFee: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>রক্তের গ্রুপ</label>
              <input className={inputCls} value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>বর্তমান বকেয়া (৳)</label>
              <input type="number" className={inputCls} value={form.monthlyDue} onChange={(e) => setForm({ ...form, monthlyDue: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className={labelCls}>ঠিকানা</label>
            <input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ করুন</button>
          </div>
        </form>
      </Modal>

      {/* Profile Modal */}
      <Modal
        open={Boolean(profileStudent)}
        onClose={() => setProfileStudent(null)}
        title="শিক্ষার্থীর বিস্তারিত প্রোফাইল"
      >
        {profileStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
              <div className="w-14 h-14 rounded-full bg-emerald-900 text-white flex items-center justify-center text-xl font-bold shrink-0">
                {profileStudent.nameBn.slice(0, 1)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{profileStudent.nameBn}</h3>
                <p className="text-xs text-slate-500">
                  {classMap[profileStudent.classId]} · রোল: {profileStudent.roll} · {profileStudent.regNo}
                </p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <p><span className="text-slate-500">পিতা:</span> {profileStudent.fatherName}</p>
              <p><span className="text-slate-500">মাতা:</span> {profileStudent.motherName}</p>
              <p><span className="text-slate-500">অভিভাবক ফোন:</span> <strong className="font-mono">{profileStudent.guardianPhone}</strong></p>
              <p><span className="text-slate-500">রক্তের গ্রুপ:</span> {profileStudent.bloodGroup}</p>
              <p><span className="text-slate-500">ধরন:</span> {profileStudent.studentType === 'residential' ? 'আবাসিক' : 'অনাবাসিক'}</p>
              <p><span className="text-slate-500">কোটা:</span> {profileStudent.category === 'orphan' ? 'এতিম' : profileStudent.category === 'poor' ? 'অসচ্ছল' : 'সাধারণ'}</p>
              <p><span className="text-slate-500">মাসিক বেতন:</span> {formatTaka(profileStudent.monthlyFee, lang)}</p>
              <p><span className="text-slate-500">মাসিক খানা:</span> {formatTaka(profileStudent.mealFee, lang)}</p>
              <p className="sm:col-span-2"><span className="text-slate-500">ঠিকানা:</span> {profileStudent.address}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Printable QR ID Card */}
      <Modal
        open={Boolean(idCardStudent)}
        onClose={() => setIdCardStudent(null)}
        title="শিক্ষার্থীর QR আইডি কার্ড"
        size="sm"
      >
        {idCardStudent && (
          <div className="space-y-4">
            <div className="w-[300px] mx-auto rounded-2xl overflow-hidden border-2 border-emerald-900 bg-white shadow-sm">
              <div className="islamic-pattern text-white p-4 text-center">
                <div className="flex justify-center mb-1.5">
                  <BrandLogo size={34} light />
                </div>
                <p className="text-xs font-bold leading-snug">{data.settings.nameBn}</p>
                <p className="text-[10px] text-emerald-200 mt-0.5">
                  শিক্ষার্থী পরিচয়পত্র · {data.settings.academicYear}
                </p>
              </div>
              <div className="p-4 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-700 text-emerald-900 flex items-center justify-center text-2xl font-bold mx-auto -mt-10 bg-white">
                  {idCardStudent.nameBn.slice(0, 1)}
                </div>
                <h4 className="text-base font-bold text-slate-900 mt-2">{idCardStudent.nameBn}</h4>
                <p className="text-xs text-slate-500">{classMap[idCardStudent.classId]}</p>

                <div className="mt-3 text-left text-xs space-y-1 border-t border-b border-slate-100 py-2.5">
                  <p className="flex justify-between"><span className="text-slate-500">রোল / রেজি:</span> <strong className="font-mono">{idCardStudent.roll} / {idCardStudent.regNo}</strong></p>
                  <p className="flex justify-between"><span className="text-slate-500">পিতা:</span> <strong>{idCardStudent.fatherName}</strong></p>
                  <p className="flex justify-between"><span className="text-slate-500">মোবাইল:</span> <strong className="font-mono">{idCardStudent.guardianPhone}</strong></p>
                  <p className="flex justify-between"><span className="text-slate-500">রক্তের গ্রুপ:</span> <strong className="text-rose-700">{idCardStudent.bloodGroup}</strong></p>
                </div>

                <div className="mt-3 flex flex-col items-center">
                  <QRCodeSVG
                    value={`MADRASA-ID:${idCardStudent.regNo}|ROLL:${idCardStudent.roll}`}
                    size={84}
                    fgColor="#064E3B"
                  />
                  <p className="text-[10px] font-mono text-slate-400 mt-1">{idCardStudent.regNo}</p>
                </div>
              </div>
              <div className="bg-emerald-900 text-white text-[10px] text-center py-1.5">
                {data.settings.phone} · জরুরি প্রয়োজনে যোগাযোগ করুন
              </div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => setIdCardStudent(null)} className={btnSecondary}>
                বন্ধ করুন
              </button>
              <button type="button" onClick={printPage} className={btnPrimary}>
                <Printer className="w-4 h-4" /> আইডি প্রিন্ট করুন
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
