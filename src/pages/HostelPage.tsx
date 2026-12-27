import React, { useState } from 'react';
import { Plus, BedDouble, UtensilsCrossed, HeartHandshake } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { formatNum, formatTaka, todayISO, currentMonthISO, uid } from '../utils/format';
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

export const HostelPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [tab, setTab] = useState<'rooms' | 'meals' | 'orphans'>('rooms');
  const [mealOpen, setMealOpen] = useState(false);

  const residentialPresent = data.attendance.filter((a) => {
    const stu = data.students.find((s) => s.id === a.studentId);
    return a.date === todayISO() && stu?.studentType === 'residential' && a.status === 'present';
  }).length;

  const [mealForm, setMealForm] = useState({
    breakfastCount: residentialPresent || 6,
    lunchCount: residentialPresent || 6,
    dinnerCount: residentialPresent || 6,
    menuNote: 'ভাত, ডাল, সবজি, মাছ',
    cost: 2600,
  });

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    updateData((prev) => ({
      ...prev,
      mealLogs: [
        { id: uid('ml'), date: todayISO(), ...mealForm },
        ...prev.mealLogs,
      ],
    }));
    setMealOpen(false);
  };

  return (
    <div>
      <PrintHeader title="হোস্টেল, বোর্ডিং খাবার ও এতিম বৃত্তি রিপোর্ট" />
      <PageHeader
        title="হোস্টেল, খাবার ও এতিম বৃত্তি"
        subtitle="রুম ও সিট বরাদ্দ, হাজিরা থেকে খাবারের হিসাব (লিল্লাহ বোর্ডিং) এবং এতিম স্পনসরশিপ"
        showPrint
        actions={
          <button type="button" onClick={() => setMealOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" /> দৈনিক মিল এন্ট্রি
          </button>
        }
      />

      <div className="no-print flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1 mb-5 w-fit">
        {[
          { k: 'rooms', label: 'রুম ও সিট বরাদ্দ', icon: <BedDouble className="w-4 h-4" /> },
          { k: 'meals', label: 'বোর্ডিং খাবারের হিসাব', icon: <UtensilsCrossed className="w-4 h-4" /> },
          { k: 'orphans', label: 'এতিম বৃত্তি ও স্পনসর', icon: <HeartHandshake className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setTab(t.k as typeof tab)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${
              tab === t.k ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'rooms' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.hostelRooms.map((rm) => {
            const occupants = data.students.filter((s) => s.hostelRoomId === rm.id);
            return (
              <div key={rm.id} className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-base font-bold text-emerald-900">রুম {rm.roomNo}</span>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    {formatNum(occupants.length, lang)} / {formatNum(rm.capacity, lang)} সিট
                  </span>
                </div>
                <p className="text-xs text-slate-500">{rm.building} · {rm.floor}</p>
                <p className="text-xs text-slate-500 mt-0.5 mb-3">তত্ত্বাবধায়ক: {rm.warden}</p>
                <div className="border-t border-slate-100 pt-2.5 space-y-1">
                  {occupants.map((o) => (
                    <p key={o.id} className="text-xs text-slate-800">
                      · {o.nameBn} {o.category === 'orphan' ? '(এতিম)' : ''}
                    </p>
                  ))}
                  {occupants.length === 0 && <p className="text-xs text-slate-400">কোনো শিক্ষার্থী নেই</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'meals' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-900">
            আজকের হাজিরা অনুযায়ী উপস্থিত আবাসিক শিক্ষার্থী: <strong className="tabular-nums">{formatNum(residentialPresent, lang)} জন</strong> — রান্নাঘরে আনুমানিক মিল প্রস্তুতির জন্য স্বয়ংক্রিয় হিসাব।
          </div>
          <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4 text-center">সকাল</th>
                  <th className="py-3 px-4 text-center">দুপুর</th>
                  <th className="py-3 px-4 text-center">রাত</th>
                  <th className="py-3 px-4">মেনু</th>
                  <th className="py-3 px-4 text-right">বাজার খরচ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.mealLogs.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{m.date}</td>
                    <td className="py-3 px-4 text-center tabular-nums">{formatNum(m.breakfastCount, lang)}</td>
                    <td className="py-3 px-4 text-center tabular-nums">{formatNum(m.lunchCount, lang)}</td>
                    <td className="py-3 px-4 text-center tabular-nums">{formatNum(m.dinnerCount, lang)}</td>
                    <td className="py-3 px-4 text-xs text-slate-700">{m.menuNote}</td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-900 tabular-nums">{formatTaka(m.cost, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orphans' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">এতিম শিক্ষার্থী</th>
                <th className="py-3 px-4">মাস</th>
                <th className="py-3 px-4">স্পনসর</th>
                <th className="py-3 px-4 text-right">বৃত্তির পরিমাণ</th>
                <th className="py-3 px-4">অবস্থা</th>
                <th className="py-3 px-4 text-right no-print">আপডেট</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.orphanStipends.map((os) => {
                const stu = data.students.find((s) => s.id === os.studentId);
                return (
                  <tr key={os.id}>
                    <td className="py-3 px-4 font-semibold text-slate-900">{stu?.nameBn || '-'}</td>
                    <td className="py-3 px-4 text-xs font-mono">{os.month || currentMonthISO()}</td>
                    <td className="py-3 px-4 text-xs text-slate-700">{os.sponsorName}</td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-800 tabular-nums">{formatTaka(os.amount, lang)}</td>
                    <td className="py-3 px-4">
                      <StatusLabel tone={os.status === 'paid' ? 'green' : 'amber'}>
                        {os.status === 'paid' ? 'প্রদান সম্পন্ন' : 'অপেক্ষমাণ'}
                      </StatusLabel>
                    </td>
                    <td className="py-3 px-4 text-right no-print">
                      {os.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateData((prev) => ({
                              ...prev,
                              orphanStipends: prev.orphanStipends.map((x) =>
                                x.id === os.id ? { ...x, status: 'paid' } : x
                              ),
                            }))
                          }
                          className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-800 rounded-lg hover:bg-emerald-100 cursor-pointer"
                        >
                          প্রদান নিশ্চিত
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={mealOpen} onClose={() => setMealOpen(false)} title="দৈনিক মিল ও বাজার খরচ">
        <form onSubmit={handleAddMeal} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>সকাল</label>
              <input type="number" className={inputCls} value={mealForm.breakfastCount} onChange={(e) => setMealForm({ ...mealForm, breakfastCount: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>দুপুর</label>
              <input type="number" className={inputCls} value={mealForm.lunchCount} onChange={(e) => setMealForm({ ...mealForm, lunchCount: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>রাত</label>
              <input type="number" className={inputCls} value={mealForm.dinnerCount} onChange={(e) => setMealForm({ ...mealForm, dinnerCount: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className={labelCls}>খাবারের মেনু</label>
            <input className={inputCls} value={mealForm.menuNote} onChange={(e) => setMealForm({ ...mealForm, menuNote: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>মোট বাজার খরচ (৳)</label>
            <input type="number" className={inputCls} value={mealForm.cost} onChange={(e) => setMealForm({ ...mealForm, cost: Number(e.target.value) })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMealOpen(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
