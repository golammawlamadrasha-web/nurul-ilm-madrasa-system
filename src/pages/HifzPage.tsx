import React, { useMemo, useState } from 'react';
import { Plus, BookOpen } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { formatNum, todayISO, uid } from '../utils/format';
import type { HifzLog } from '../types';
import {
  PageHeader,
  Modal,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
} from '../components/ui/Shared';

export const HifzPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [modalOpen, setModalOpen] = useState(false);

  const hifzStudents = useMemo(
    () => data.students.filter((s) => s.departmentId === 'hifz'),
    [data.students]
  );

  const [form, setForm] = useState({
    studentId: hifzStudents[0]?.id || data.students[0]?.id || '',
    para: 15,
    page: 10,
    sabak: '১ পৃষ্ঠা',
    saatSabak: '৩ পৃষ্ঠা',
    ammokhta: 'আধা পারা',
    mistakes: 0,
    tajweedGrade: 'মুমতায' as HifzLog['tajweedGrade'],
    remarks: '',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const rec: HifzLog = {
      id: uid('hf'),
      date: todayISO(),
      studentId: form.studentId,
      para: Math.min(30, Math.max(1, Number(form.para))),
      page: Math.min(20, Math.max(1, Number(form.page))),
      sabak: form.sabak,
      saatSabak: form.saatSabak,
      ammokhta: form.ammokhta,
      mistakes: Math.max(0, Number(form.mistakes)),
      tajweedGrade: form.tajweedGrade,
      teacherId: 'stf-2',
      remarks: form.remarks,
    };
    updateData((prev) => ({ ...prev, hifzLogs: [rec, ...prev.hifzLogs] }));
    setModalOpen(false);
  };

  return (
    <div>
      <PrintHeader title="হিফজুল কুরআন অগ্রগতি প্রতিবেদন (সবক, সবকী, আম্মোখতা)" />
      <PageHeader
        title="হিফজ ট্র্যাকিং (সবক / সাত সবক / আম্মোখতা)"
        subtitle="পারা ও পৃষ্ঠা অনুযায়ী দৈনিক হিফজ অগ্রগতি, ভুলের সংখ্যা ও তাজউইদ গ্রেডিং"
        showPrint
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" /> দৈনিক সবক এন্ট্রি
          </button>
        }
      />

      {/* Hifz Student Progress Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {hifzStudents.map((stu) => {
          const latest = data.hifzLogs.find((l) => l.studentId === stu.id);
          const para = latest?.para || 1;
          const pct = Math.round((para / 30) * 100);
          return (
            <div key={stu.id} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-amber-700">
                  {latest?.tajweedGrade || 'চলমান'}
                </span>
              </div>
              <p className="font-bold text-slate-900 text-sm">{stu.nameBn}</p>
              <p className="text-xs text-slate-500 mt-0.5">
                পারা: {formatNum(para, lang)} / {formatNum(30, lang)} · পৃষ্ঠা: {formatNum(latest?.page || 0, lang)}
              </p>
              <div className="w-full h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-emerald-700 rounded-full"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1 text-right tabular-nums">
                {formatNum(pct, lang)}% সম্পন্ন
              </p>
            </div>
          );
        })}
      </div>

      {/* Logs Table */}
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">তারিখ</th>
                <th className="py-3 px-4">শিক্ষার্থী</th>
                <th className="py-3 px-4">পারা / পৃষ্ঠা</th>
                <th className="py-3 px-4">সবক</th>
                <th className="py-3 px-4">সাত সবক (সবকী)</th>
                <th className="py-3 px-4">আম্মোখতা</th>
                <th className="py-3 px-4 text-center">ভুল</th>
                <th className="py-3 px-4">তাজউইদ মান</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.hifzLogs.map((log) => {
                const stu = data.students.find((s) => s.id === log.studentId);
                return (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{log.date}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{stu?.nameBn || '-'}</td>
                    <td className="py-3 px-4 text-xs font-semibold text-emerald-900 tabular-nums">
                      পারা {formatNum(log.para, lang)} · পৃ. {formatNum(log.page, lang)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{log.sabak}</td>
                    <td className="py-3 px-4 text-xs text-slate-700">{log.saatSabak}</td>
                    <td className="py-3 px-4 text-xs text-slate-700">{log.ammokhta}</td>
                    <td className="py-3 px-4 text-center text-xs font-bold tabular-nums">
                      <span className={log.mistakes > 2 ? 'text-rose-700' : 'text-emerald-700'}>
                        {formatNum(log.mistakes, lang)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <p className="font-semibold text-emerald-800">{log.tajweedGrade}</p>
                      {log.remarks && <p className="text-[11px] text-slate-400">{log.remarks}</p>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="দৈনিক হিফজ সবক এন্ট্রি">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelCls}>শিক্ষার্থী</label>
              <select className={inputCls} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
                {hifzStudents.map((s) => <option key={s.id} value={s.id}>{s.nameBn} (রোল: {s.roll})</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>পারা (১-৩০)</label>
              <input type="number" min={1} max={30} className={inputCls} value={form.para} onChange={(e) => setForm({ ...form, para: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>পৃষ্ঠা (১-২০)</label>
              <input type="number" min={1} max={20} className={inputCls} value={form.page} onChange={(e) => setForm({ ...form, page: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>সবক</label>
              <input className={inputCls} value={form.sabak} onChange={(e) => setForm({ ...form, sabak: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>সাত সবক (সবকী)</label>
              <input className={inputCls} value={form.saatSabak} onChange={(e) => setForm({ ...form, saatSabak: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>আম্মোখতা</label>
              <input className={inputCls} value={form.ammokhta} onChange={(e) => setForm({ ...form, ammokhta: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>ভুলের সংখ্যা</label>
              <input type="number" min={0} className={inputCls} value={form.mistakes} onChange={(e) => setForm({ ...form, mistakes: Number(e.target.value) })} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>তাজউইদ গ্রেড</label>
              <select className={inputCls} value={form.tajweedGrade} onChange={(e) => setForm({ ...form, tajweedGrade: e.target.value as HifzLog['tajweedGrade'] })}>
                <option value="মুমতায">মুমতায (উত্তম)</option>
                <option value="জায়্যিদ জিদ্দান">জায়্যিদ জিদ্দান (খুব ভালো)</option>
                <option value="জায়্যিদ">জায়্যিদ (ভালো)</option>
                <option value="মাকবুল">মাকবুল (গ্রহণযোগ্য)</option>
                <option value="পুনরাবৃত্তি">পুনরাবৃত্তি</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>শিক্ষকের মন্তব্য</label>
              <input className={inputCls} value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ করুন</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
