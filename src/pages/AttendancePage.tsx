import React, { useMemo, useState } from 'react';
import { QrCode, Fingerprint, Radio, Send, CheckCircle2 } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { formatNum, todayISO, uid } from '../utils/format';
import type { AttendanceStatus } from '../types';
import {
  PageHeader,
  btnPrimary,
  btnSecondary,
  inputCls,
  PrintHeader,
} from '../components/ui/Shared';

export const AttendancePage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [date, setDate] = useState(todayISO());
  const [classFilter, setClassFilter] = useState<string>('all');
  const [scanMode, setScanMode] = useState<'qr' | 'rfid' | 'biometric'>('qr');
  const [scanInput, setScanInput] = useState('');
  const [scanNotice, setScanNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<'manual' | 'scanner' | 'report'>('manual');

  const students = useMemo(
    () =>
      data.students.filter(
        (s) => s.status === 'active' && (classFilter === 'all' || s.classId === classFilter)
      ),
    [data.students, classFilter]
  );

  const getStatus = (studentId: string): AttendanceStatus => {
    const rec = data.attendance.find((a) => a.date === date && a.studentId === studentId);
    return rec?.status || 'present';
  };

  const markAttendance = (
    studentId: string,
    classId: string,
    status: AttendanceStatus,
    method: 'manual' | 'qr' | 'rfid' | 'biometric' = 'manual'
  ) => {
    updateData((prev) => {
      const rest = prev.attendance.filter((a) => !(a.date === date && a.studentId === studentId));
      return {
        ...prev,
        attendance: [
          ...rest,
          {
            id: uid('att'),
            date,
            studentId,
            classId,
            status,
            method,
            time: new Date().toTimeString().slice(0, 5),
          },
        ],
      };
    });
  };

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    const q = scanInput.trim().toLowerCase();
    if (!q) return;
    const stu = data.students.find(
      (s) => s.roll.toLowerCase() === q || s.regNo.toLowerCase() === q || s.id.toLowerCase() === q
    );
    if (!stu) {
      setScanNotice(`আইডি "${scanInput}" খুঁজে পাওয়া যায়নি। উদাহরণ: 101 বা NU-2026-102`);
      return;
    }
    markAttendance(stu.id, stu.classId, 'present', scanMode);
    setScanNotice(
      `সফলভাবে উপস্থিত চিহ্নিত: ${stu.nameBn} (রোল: ${stu.roll}) — মাধ্যম: ${scanMode.toUpperCase()}`
    );
    setScanInput('');
  };

  const sendAbsentSms = () => {
    const absentees = data.students.filter((s) => {
      const rec = data.attendance.find((a) => a.date === date && a.studentId === s.id);
      return rec?.status === 'absent';
    });
    if (absentees.length === 0) {
      setScanNotice('আজ কোনো অনুপস্থিত শিক্ষার্থী নেই।');
      return;
    }
    const logs = absentees.map((s) => ({
      id: uid('sms'),
      date,
      recipient: s.guardianName,
      phone: s.guardianPhone,
      channel: 'sms' as const,
      message: `আসসালামু আলাইকুম। আপনার সন্তান ${s.nameBn} আজ (${date}) মাদ্রাসায় অনুপস্থিত। - ${data.settings.nameBn}`,
      status: 'sent' as const,
    }));
    updateData((prev) => ({ ...prev, smsLogs: [...logs, ...prev.smsLogs] }));
    setScanNotice(`${logs.length} জন অনুপস্থিত শিক্ষার্থীর অভিভাবকের জন্য SMS লগ তৈরি হয়েছে।`);
  };

  const classMap = Object.fromEntries(data.classes.map((c) => [c.id, c.nameBn]));

  const summary = useMemo(() => {
    const list = data.attendance.filter((a) => a.date === date);
    return {
      present: list.filter((a) => a.status === 'present').length,
      absent: list.filter((a) => a.status === 'absent').length,
      late: list.filter((a) => a.status === 'late').length,
      leave: list.filter((a) => a.status === 'leave').length,
    };
  }, [data.attendance, date]);

  return (
    <div>
      <PrintHeader title="দৈনিক ও মাসিক হাজিরা রিপোর্ট" subtitle={`তারিখ: ${date}`} />
      <PageHeader
        title="হাজিরা ও QR/RFID/বায়োমেট্রিক স্ক্যান"
        subtitle="ক্লাসভিত্তিক ম্যানুয়াল হাজিরা, ডিভাইস স্ক্যান সিমুলেশন ও অনুপস্থিত SMS অ্যালার্ট"
        showPrint
        actions={
          <button type="button" onClick={sendAbsentSms} className={btnSecondary}>
            <Send className="w-4 h-4 text-emerald-700" /> অনুপস্থিত SMS পাঠান
          </button>
        }
      />

      {(() => {
        const holiday = (data.holidays || []).find((h) => h.date === date);
        if (!holiday) return null;
        return (
          <div className="no-print mb-4 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>ছুটির দিন ({holiday.date}):</strong> {holiday.title} — (
              {holiday.type === 'islamic' ? 'ইসলামি ছুটি' : holiday.type === 'national' ? 'জাতীয় ছুটি' : 'মাদ্রাসার নিজস্ব ছুটি'})।
              এই তারিখে সাধারণ ক্লাস বন্ধ থাকবে।
            </span>
          </div>
        );
      })()}

      {scanNotice && (
        <div className="no-print mb-4 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{scanNotice}</span>
        </div>
      )}

      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">উপস্থিত</p>
          <p className="text-xl font-bold text-emerald-700 tabular-nums">{formatNum(summary.present, lang)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">অনুপস্থিত</p>
          <p className="text-xl font-bold text-rose-700 tabular-nums">{formatNum(summary.absent, lang)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">বিলম্বে উপস্থিত</p>
          <p className="text-xl font-bold text-amber-700 tabular-nums">{formatNum(summary.late, lang)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">ছুটিতে</p>
          <p className="text-xl font-bold text-sky-700 tabular-nums">{formatNum(summary.leave, lang)}</p>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1">
          {[
            { k: 'manual', label: 'ম্যানুয়াল হাজিরা' },
            { k: 'scanner', label: 'QR / RFID / বায়োমেট্রিক' },
            { k: 'report', label: 'মাসিক % রিপোর্ট' },
          ].map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setTab(t.k as typeof tab)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${
                tab === t.k ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`${inputCls} w-auto`}
          />
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className={`${inputCls} w-auto`}
          >
            <option value="all">সকল জামাত</option>
            {data.classes.map((c) => (
              <option key={c.id} value={c.id}>{c.nameBn}</option>
            ))}
          </select>
        </div>
      </div>

      {tab === 'scanner' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-2xl mb-5">
          <h3 className="text-base font-bold text-slate-900 mb-3">
            ডিভাইস স্ক্যান সিমুলেটর (রোল বা রেজি নং দিন)
          </h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {[
              { id: 'qr', label: 'QR কোড', icon: <QrCode className="w-4 h-4" /> },
              { id: 'rfid', label: 'RFID কার্ড', icon: <Radio className="w-4 h-4" /> },
              { id: 'biometric', label: 'ফিঙ্গারপ্রিন্ট / বায়োমেট্রিক', icon: <Fingerprint className="w-4 h-4" /> },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setScanMode(m.id as typeof scanMode)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                  scanMode === m.id
                    ? 'bg-emerald-900 text-white border-emerald-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {m.icon} {m.label}
              </button>
            ))}
          </div>
          <form onSubmit={handleScan} className="flex gap-2">
            <input
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="রোল নম্বর (যেমন: 101) বা রেজি (NU-2026-102)..."
              className={inputCls}
            />
            <button type="submit" className={btnPrimary}>স্ক্যান করুন</button>
          </form>
          <p className="text-xs text-slate-400 mt-3">
            উদাহরণ: 101, 102, 104, 201 অথবা NU-2026-105 লিখে পরীক্ষা করুন।
          </p>
        </div>
      )}

      {(tab === 'manual' || tab === 'scanner') && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="divide-y divide-slate-100">
            {students.map((stu) => {
              const status = getStatus(stu.id);
              const rec = data.attendance.find((a) => a.date === date && a.studentId === stu.id);
              return (
                <div
                  key={stu.id}
                  className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      <span className="font-mono text-xs text-slate-400 mr-2">#{stu.roll}</span>
                      {stu.nameBn}
                    </p>
                    <p className="text-xs text-slate-500">
                      {classMap[stu.classId]} {rec ? `· মাধ্যম: ${rec.method.toUpperCase()} (${rec.time || '-'})` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['present', 'absent', 'late', 'leave'] as AttendanceStatus[]).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => markAttendance(stu.id, stu.classId, s, 'manual')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          status === s
                            ? s === 'present'
                              ? 'bg-emerald-800 text-white border-emerald-800'
                              : s === 'absent'
                                ? 'bg-rose-700 text-white border-rose-700'
                                : s === 'late'
                                  ? 'bg-amber-600 text-white border-amber-600'
                                  : 'bg-sky-700 text-white border-sky-700'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {s === 'present' ? 'উপস্থিত' : s === 'absent' ? 'অনুপস্থিত' : s === 'late' ? 'দেরি' : 'ছুটি'}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'report' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">রোল</th>
                  <th className="py-3 px-4">শিক্ষার্থী</th>
                  <th className="py-3 px-4">জামাত</th>
                  <th className="py-3 px-4 text-right">মোট রেকর্ড</th>
                  <th className="py-3 px-4 text-right">উপস্থিত</th>
                  <th className="py-3 px-4 text-right">হার (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((stu) => {
                  const recs = data.attendance.filter((a) => a.studentId === stu.id);
                  const pres = recs.filter((r) => r.status === 'present' || r.status === 'late').length;
                  const pct = recs.length > 0 ? Math.round((pres / recs.length) * 100) : 100;
                  return (
                    <tr key={stu.id}>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">{stu.roll}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{stu.nameBn}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{classMap[stu.classId]}</td>
                      <td className="py-3 px-4 text-right tabular-nums text-xs">{formatNum(recs.length, lang)}</td>
                      <td className="py-3 px-4 text-right tabular-nums text-xs text-emerald-700 font-semibold">{formatNum(pres, lang)}</td>
                      <td className="py-3 px-4 text-right tabular-nums text-xs font-bold">
                        <span className={pct < 75 ? 'text-rose-700' : 'text-emerald-800'}>
                          {formatNum(pct, lang)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
