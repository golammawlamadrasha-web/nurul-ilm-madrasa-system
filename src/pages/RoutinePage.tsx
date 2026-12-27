import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { uid } from '../utils/format';
import type { RoutineSlot } from '../types';
import {
  PageHeader,
  Modal,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
} from '../components/ui/Shared';

const DAYS: { key: RoutineSlot['day']; label: string }[] = [
  { key: 'sat', label: 'শনিবার' },
  { key: 'sun', label: 'রবিবার' },
  { key: 'mon', label: 'সোমবার' },
  { key: 'tue', label: 'মঙ্গলবার' },
  { key: 'wed', label: 'বুধবার' },
  { key: 'thu', label: 'বৃহস্পতিবার' },
];

export const RoutinePage: React.FC = () => {
  const { data, updateData } = useMadrasaStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    day: 'sat' as RoutineSlot['day'],
    period: 1,
    timeRange: '০৮:০০ - ০৮:৪৫',
    classId: data.classes[0]?.id || '',
    subject: '',
    teacherId: data.staff[0]?.id || '',
    room: 'কক্ষ-১০১',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim()) return;
    updateData((prev) => ({
      ...prev,
      routines: [...prev.routines, { id: uid('rt'), ...form, subject: form.subject.trim() }],
    }));
    setModalOpen(false);
  };

  return (
    <div>
      <PrintHeader title="সাপ্তাহিক ক্লাস রুটিন" />
      <PageHeader
        title="সাপ্তাহিক ক্লাস রুটিন"
        subtitle="বার, ঘণ্টা, জামাত, কিতাব ও উস্তাদ অনুযায়ী সাপ্তাহিক সময়সূচি"
        showPrint
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" /> নতুন পিরিয়ড যোগ করুন
          </button>
        }
      />

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {DAYS.map((day) => {
          const slots = data.routines
            .filter((r) => r.day === day.key)
            .sort((a, b) => a.period - b.period);
          return (
            <div key={day.key} className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-emerald-900 text-white text-sm font-bold flex justify-between">
                <span>{day.label}</span>
                <span className="text-xs font-normal text-emerald-200">{slots.length} টি ক্লাস</span>
              </div>
              <div className="divide-y divide-slate-100">
                {slots.map((slot) => {
                  const cls = data.classes.find((c) => c.id === slot.classId);
                  const teacher = data.staff.find((t) => t.id === slot.teacherId);
                  return (
                    <div key={slot.id} className="p-3.5 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-emerald-800">{slot.timeRange} · পিরিয়ড {slot.period}</p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{slot.subject}</p>
                        <p className="text-xs text-slate-500">{cls?.nameBn || '-'} · {teacher?.nameBn || '-'}</p>
                        <p className="text-[11px] text-slate-400">{slot.room}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateData((prev) => ({ ...prev, routines: prev.routines.filter((r) => r.id !== slot.id) }))}
                        className="p-1 text-slate-400 hover:text-rose-700 no-print cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
                {slots.length === 0 && (
                  <p className="p-4 text-xs text-slate-400 text-center">কোনো রুটিন যুক্ত নেই</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="রুটিনে নতুন ক্লাস যোগ করুন">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>বার</label>
              <select className={inputCls} value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value as RoutineSlot['day'] })}>
                {DAYS.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>সময়</label>
              <input className={inputCls} value={form.timeRange} onChange={(e) => setForm({ ...form, timeRange: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>জামাত / ক্লাস</label>
              <select className={inputCls} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}>
                {data.classes.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>শিক্ষক</label>
              <select className={inputCls} value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}>
                {data.staff.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>বিষয় / কিতাব *</label>
              <input required className={inputCls} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>কক্ষ নং</label>
              <input className={inputCls} value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
