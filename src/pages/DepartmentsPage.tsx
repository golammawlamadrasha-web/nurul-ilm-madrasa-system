import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Layers } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { DEPT_LABELS } from '../i18n';
import { formatNum, formatTaka, uid } from '../utils/format';
import type { ClassItem, DepartmentId } from '../types';
import {
  PageHeader,
  Modal,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
} from '../components/ui/Shared';

const SHIFT_LABELS = {
  morning: 'সকাল',
  day: 'দিন',
  residential: 'আবাসিক (ফুল টাইম)',
};

export const DepartmentsPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [selectedDept, setSelectedDept] = useState<DepartmentId | 'all'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClassItem | null>(null);

  const [form, setForm] = useState({
    departmentId: 'nurani' as DepartmentId,
    nameBn: '',
    nameEn: '',
    section: 'ক',
    shift: 'morning' as 'morning' | 'day' | 'residential',
    monthlyFee: 800,
    mealFee: 2000,
    subjectsText: 'কুরআন মাজীদ, আরবি, বাংলা, গণিত',
    classTeacherId: '',
  });

  const filteredClasses =
    selectedDept === 'all'
      ? data.classes
      : data.classes.filter((c) => c.departmentId === selectedDept);

  const openAdd = () => {
    setEditing(null);
    setForm({
      departmentId: selectedDept === 'all' ? 'kitab' : selectedDept,
      nameBn: '',
      nameEn: '',
      section: 'ক',
      shift: 'morning',
      monthlyFee: 800,
      mealFee: 2000,
      subjectsText: 'কুরআন, ফিকহ, আরবি, বাংলা',
      classTeacherId: data.staff[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (cls: ClassItem) => {
    setEditing(cls);
    setForm({
      departmentId: cls.departmentId,
      nameBn: cls.nameBn,
      nameEn: cls.nameEn,
      section: cls.section,
      shift: cls.shift,
      monthlyFee: cls.monthlyFee,
      mealFee: cls.mealFee,
      subjectsText: cls.subjects.join(', '),
      classTeacherId: cls.classTeacherId || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameBn.trim()) return;
    const subjects = form.subjectsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editing) {
      updateData((prev) => ({
        ...prev,
        classes: prev.classes.map((c) =>
          c.id === editing.id
            ? {
                ...c,
                departmentId: form.departmentId,
                nameBn: form.nameBn.trim(),
                nameEn: form.nameEn.trim() || form.nameBn.trim(),
                section: form.section.trim() || 'ক',
                shift: form.shift,
                monthlyFee: Number(form.monthlyFee) || 0,
                mealFee: Number(form.mealFee) || 0,
                subjects,
                classTeacherId: form.classTeacherId || undefined,
              }
            : c
        ),
      }));
    } else {
      const next: ClassItem = {
        id: uid('cls'),
        departmentId: form.departmentId,
        nameBn: form.nameBn.trim(),
        nameEn: form.nameEn.trim() || form.nameBn.trim(),
        section: form.section.trim() || 'ক',
        shift: form.shift,
        monthlyFee: Number(form.monthlyFee) || 0,
        mealFee: Number(form.mealFee) || 0,
        subjects,
        classTeacherId: form.classTeacherId || undefined,
      };
      updateData((prev) => ({ ...prev, classes: [...prev.classes, next] }));
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    updateData((prev) => ({
      ...prev,
      classes: prev.classes.filter((c) => c.id !== id),
    }));
  };

  return (
    <div>
      <PrintHeader title="বিভাগ, জামাত ও বিষয় তালিকা" />
      <PageHeader
        title="বিভাগ ও ক্লাস ব্যবস্থাপনা"
        subtitle="নূরানী, হিফজ, কিতাব (কওমি) ও আলিয়া বিভাগ এবং জামাত, শাখা, শিফট ও কিতাব/বিষয়"
        showPrint
        actions={
          <button type="button" onClick={openAdd} className={btnPrimary}>
            <Plus className="w-4 h-4" /> নতুন ক্লাস / জামাত
          </button>
        }
      />

      {/* Department Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {data.departments.map((dept) => {
          const classCount = data.classes.filter((c) => c.departmentId === dept.id).length;
          const stuCount = data.students.filter((s) => s.departmentId === dept.id).length;
          const active = selectedDept === dept.id;
          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => setSelectedDept(active ? 'all' : dept.id)}
              className={`text-left p-5 rounded-xl border transition-colors cursor-pointer bg-white ${
                active ? 'border-emerald-700 ring-2 ring-emerald-600/15' : 'border-slate-200 hover:border-emerald-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-emerald-800 tabular-nums">
                  {formatNum(stuCount, lang)} শিক্ষার্থী
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{dept.nameBn}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{dept.description}</p>
              <p className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-100">
                বিভাগীয় প্রধান: {dept.headTeacher} · {formatNum(classCount, lang)} টি জামাত
              </p>
            </button>
          );
        })}
      </div>

      {/* Filter bar */}
      <div className="no-print flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1.5 mb-4 w-fit">
        <button
          type="button"
          onClick={() => setSelectedDept('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
            selectedDept === 'all' ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          সকল বিভাগ ({formatNum(data.classes.length, lang)})
        </button>
        {data.departments.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setSelectedDept(d.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
              selectedDept === d.id ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {DEPT_LABELS[d.id][lang]}
          </button>
        ))}
      </div>

      {/* Classes Table */}
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">ক্লাস / জামাত</th>
                <th className="py-3 px-4">বিভাগ</th>
                <th className="py-3 px-4">শাখা ও শিফট</th>
                <th className="py-3 px-4">শ্রেণি শিক্ষক</th>
                <th className="py-3 px-4">বিষয় / কিতাবসমূহ</th>
                <th className="py-3 px-4 text-right">বেতন / খানা</th>
                <th className="py-3 px-4 text-right no-print">কার্যক্রম</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClasses.map((cls) => {
                const teacher = data.staff.find((s) => s.id === cls.classTeacherId);
                return (
                  <tr key={cls.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{cls.nameBn}</p>
                      <p className="text-xs text-slate-400">{cls.nameEn}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {DEPT_LABELS[cls.departmentId][lang]}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      শাখা: {cls.section} · {SHIFT_LABELS[cls.shift]}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {teacher?.nameBn || 'নির্ধারিত নয়'}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">
                      {cls.subjects.join(', ')}
                    </td>
                    <td className="py-3 px-4 text-right text-xs tabular-nums whitespace-nowrap">
                      <p className="font-semibold text-slate-900">{formatTaka(cls.monthlyFee, lang)}</p>
                      <p className="text-slate-400">খানা: {formatTaka(cls.mealFee, lang)}</p>
                    </td>
                    <td className="py-3 px-4 text-right no-print whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(cls)}
                        className="p-1.5 text-slate-500 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg cursor-pointer"
                        title="সম্পাদনা"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cls.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer ml-1"
                        title="মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'ক্লাস / জামাত সম্পাদনা' : 'নতুন ক্লাস / জামাত যোগ করুন'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>বিভাগ</label>
              <select
                className={inputCls}
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value as DepartmentId })}
              >
                {data.departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nameBn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>শিফট</label>
              <select
                className={inputCls}
                value={form.shift}
                onChange={(e) =>
                  setForm({ ...form, shift: e.target.value as 'morning' | 'day' | 'residential' })
                }
              >
                <option value="morning">সকাল</option>
                <option value="day">দিন</option>
                <option value="residential">আবাসিক (ফুল টাইম)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>ক্লাস / জামাতের নাম (বাংলা)</label>
              <input
                className={inputCls}
                required
                value={form.nameBn}
                onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                placeholder="যেমন: দাওরায়ে হাদিস"
              />
            </div>
            <div>
              <label className={labelCls}>ইংরেজি নাম</label>
              <input
                className={inputCls}
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                placeholder="e.g. Dawrah-e-Hadith"
              />
            </div>
            <div>
              <label className={labelCls}>শাখা</label>
              <input
                className={inputCls}
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>শ্রেণি শিক্ষক</label>
              <select
                className={inputCls}
                value={form.classTeacherId}
                onChange={(e) => setForm({ ...form, classTeacherId: e.target.value })}
              >
                <option value="">নির্বাচন করুন</option>
                {data.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>মাসিক বেতন (৳)</label>
              <input
                type="number"
                className={inputCls}
                value={form.monthlyFee}
                onChange={(e) => setForm({ ...form, monthlyFee: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>মাসিক খানা ফি (৳)</label>
              <input
                type="number"
                className={inputCls}
                value={form.mealFee}
                onChange={(e) => setForm({ ...form, mealFee: Number(e.target.value) })}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>বিষয় / কিতাবসমূহ (কমা দিয়ে আলাদা করুন)</label>
            <textarea
              rows={2}
              className={inputCls}
              value={form.subjectsText}
              onChange={(e) => setForm({ ...form, subjectsText: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              বাতিল
            </button>
            <button type="submit" className={btnPrimary}>
              সংরক্ষণ করুন
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
