import React, { useMemo, useState } from 'react';
import { Plus, Printer, Award } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { calculateGrade, formatNum, uid, printPage } from '../utils/format';
import type { Exam } from '../types';
import {
  PageHeader,
  Modal,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
} from '../components/ui/Shared';

export const ExamsPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [tab, setTab] = useState<'setup' | 'marks' | 'results' | 'tabulation' | 'admit'>('results');
  const [selectedExamId, setSelectedExamId] = useState(data.exams[1]?.id || data.exams[0]?.id || '');
  const [selectedClassId, setSelectedClassId] = useState('cls-hifz-1');
  const [examModal, setExamModal] = useState(false);
  const [markModal, setMarkModal] = useState(false);
  const [marksheetStuId, setMarksheetStuId] = useState<string | null>(null);

  const [examForm, setExamForm] = useState({
    nameBn: '',
    term: 'সাময়িক',
    startDate: '2027-03-01',
    endDate: '2027-03-12',
  });

  const [markForm, setMarkForm] = useState({
    studentId: data.students[0]?.id || '',
    subject: 'সবক',
    marks: 85,
    fullMarks: 100,
  });

  const classMap = useMemo(
    () => Object.fromEntries(data.classes.map((c) => [c.id, c.nameBn])),
    [data.classes]
  );

  const currentExam = data.exams.find((e) => e.id === selectedExamId) || data.exams[0];

  const meritRows = useMemo(() => {
    const classStudents = data.students.filter((s) => s.classId === selectedClassId);
    const rows = classStudents.map((stu) => {
      const marks = data.examMarks.filter(
        (m) => m.examId === selectedExamId && m.studentId === stu.id
      );
      const total = marks.reduce((s, m) => s + m.marks, 0);
      const full = marks.reduce((s, m) => s + m.fullMarks, 0);
      const pct = full > 0 ? Math.round((total / full) * 100) : 0;
      const gradeInfo = calculateGrade(pct);
      return { stu, marks, total, full, pct, gradeInfo };
    });
    return rows.sort((a, b) => b.total - a.total);
  }, [data.students, data.examMarks, selectedExamId, selectedClassId]);

  const classSubjects = useMemo(() => {
    const cls = data.classes.find((c) => c.id === selectedClassId);
    return cls?.subjects || [];
  }, [data.classes, selectedClassId]);

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.nameBn.trim()) return;
    const next: Exam = {
      id: uid('ex'),
      nameBn: examForm.nameBn.trim(),
      nameEn: examForm.nameBn.trim(),
      departmentId: 'all',
      term: examForm.term,
      startDate: examForm.startDate,
      endDate: examForm.endDate,
      status: 'upcoming',
    };
    updateData((prev) => ({ ...prev, exams: [next, ...prev.exams] }));
    setSelectedExamId(next.id);
    setExamModal(false);
  };

  const handleAddMark = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = data.students.find((s) => s.id === markForm.studentId);
    if (!stu || !selectedExamId) return;
    updateData((prev) => {
      const rest = prev.examMarks.filter(
        (m) =>
          !(
            m.examId === selectedExamId &&
            m.studentId === stu.id &&
            m.subject === markForm.subject
          )
      );
      return {
        ...prev,
        examMarks: [
          ...rest,
          {
            id: uid('em'),
            examId: selectedExamId,
            studentId: stu.id,
            classId: stu.classId,
            subject: markForm.subject,
            marks: Number(markForm.marks) || 0,
            fullMarks: Number(markForm.fullMarks) || 100,
          },
        ],
      };
    });
    setMarkModal(false);
  };

  return (
    <div>
      <PrintHeader
        title={currentExam?.nameBn || 'পরীক্ষা ও ফলাফল'}
        subtitle={`জামাত: ${classMap[selectedClassId] || '-'}`}
      />
      <PageHeader
        title="পরীক্ষা, নম্বর এন্ট্রি ও ফলাফল"
        subtitle="অটো গ্রেড/GPA, মেধাক্রম, মার্কশিট, ট্যাবুলেশন শিট ও প্রবেশপত্র প্রিন্ট"
        showPrint
        actions={
          <div className="flex gap-2">
            <button type="button" onClick={() => setMarkModal(true)} className={btnSecondary}>
              + নম্বর এন্ট্রি
            </button>
            <button type="button" onClick={() => setExamModal(true)} className={btnPrimary}>
              <Plus className="w-4 h-4" /> নতুন পরীক্ষা
            </button>
          </div>
        }
      />

      {/* Selectors */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1">
          {[
            { k: 'results', label: 'ফলাফল ও মেধাক্রম' },
            { k: 'tabulation', label: 'ট্যাবুলেশন শিট' },
            { k: 'admit', label: 'প্রবেশপত্র (Admit Card)' },
            { k: 'marks', label: 'সকল নম্বর তালিকা' },
            { k: 'setup', label: 'পরীক্ষা তালিকা' },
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

        <div className="flex flex-wrap gap-2">
          <select
            className={`${inputCls} w-auto`}
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
          >
            {data.exams.map((ex) => (
              <option key={ex.id} value={ex.id}>{ex.nameBn}</option>
            ))}
          </select>
          <select
            className={`${inputCls} w-auto`}
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
          >
            {data.classes.map((c) => (
              <option key={c.id} value={c.id}>{c.nameBn}</option>
            ))}
          </select>
        </div>
      </div>

      {tab === 'results' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">মেধাক্রম</th>
                <th className="py-3 px-4">রোল</th>
                <th className="py-3 px-4">শিক্ষার্থীর নাম</th>
                <th className="py-3 px-4 text-right">প্রাপ্ত / মোট</th>
                <th className="py-3 px-4 text-right">শতকরা</th>
                <th className="py-3 px-4 text-center">গ্রেড / GPA</th>
                <th className="py-3 px-4">মন্তব্য</th>
                <th className="py-3 px-4 text-right no-print">মার্কশিট</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {meritRows.map((row, idx) => (
                <tr key={row.stu.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-bold text-emerald-900 tabular-nums">
                    {row.full > 0 ? `#${formatNum(idx + 1, lang)}` : '-'}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{row.stu.roll}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.stu.nameBn}</td>
                  <td className="py-3 px-4 text-right tabular-nums text-xs">
                    {row.full > 0 ? `${formatNum(row.total, lang)} / ${formatNum(row.full, lang)}` : 'নম্বর এন্ট্রি নেই'}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-xs font-semibold">
                    {row.full > 0 ? `${formatNum(row.pct, lang)}%` : '-'}
                  </td>
                  <td className="py-3 px-4 text-center text-xs font-bold">
                    {row.full > 0 ? `${row.gradeInfo.grade} (${row.gradeInfo.gpa.toFixed(2)})` : '-'}
                  </td>
                  <td className="py-3 px-4 text-xs text-emerald-800 font-medium">
                    {row.full > 0 ? row.gradeInfo.labelBn : '-'}
                  </td>
                  <td className="py-3 px-4 text-right no-print">
                    <button
                      type="button"
                      onClick={() => setMarksheetStuId(row.stu.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5" /> মার্কশিট
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'tabulation' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-3 px-3 text-left">রোল</th>
                <th className="py-3 px-3 text-left">শিক্ষার্থী</th>
                {classSubjects.map((sub) => (
                  <th key={sub} className="py-3 px-3 text-center">{sub}</th>
                ))}
                <th className="py-3 px-3 text-right">মোট</th>
                <th className="py-3 px-3 text-center">গ্রেড</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {meritRows.map((row) => (
                <tr key={row.stu.id}>
                  <td className="py-2.5 px-3 font-mono">{row.stu.roll}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{row.stu.nameBn}</td>
                  {classSubjects.map((sub) => {
                    const m = row.marks.find((x) => x.subject === sub);
                    return (
                      <td key={sub} className="py-2.5 px-3 text-center tabular-nums">
                        {m ? formatNum(m.marks, lang) : '-'}
                      </td>
                    );
                  })}
                  <td className="py-2.5 px-3 text-right font-bold tabular-nums">{formatNum(row.total, lang)}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-emerald-800">{row.full > 0 ? row.gradeInfo.grade : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'admit' && (
        <div className="grid md:grid-cols-2 gap-4">
          {meritRows.map((row) => (
            <div key={row.stu.id} className="print-surface bg-white border-2 border-emerald-900 rounded-xl p-5 break-inside-avoid">
              <div className="text-center border-b border-slate-200 pb-2.5 mb-3">
                <p className="font-arabic text-sm text-emerald-900">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                <h4 className="text-base font-bold text-slate-900">{data.settings.nameBn}</h4>
                <p className="text-xs font-semibold text-emerald-800 mt-0.5">
                  প্রবেশপত্র — {currentExam?.nameBn}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <p>নাম: <strong>{row.stu.nameBn}</strong></p>
                <p>রোল নং: <strong className="font-mono">{row.stu.roll}</strong></p>
                <p>জামাত: <strong>{classMap[row.stu.classId]}</strong></p>
                <p>পিতা: <strong>{row.stu.fatherName}</strong></p>
                <p className="col-span-2">পরীক্ষার তারিখ: <strong>{currentExam?.startDate} → {currentExam?.endDate}</strong></p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-200 flex justify-between text-[11px] text-slate-500">
                <span>পরীক্ষা নিয়ন্ত্রক</span>
                <span>মুহতামিম</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'marks' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">শিক্ষার্থী</th>
                <th className="py-3 px-4">বিষয়</th>
                <th className="py-3 px-4 text-right">প্রাপ্ত নম্বর</th>
                <th className="py-3 px-4 text-right">পূর্ণমান</th>
                <th className="py-3 px-4">গ্রেড</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.examMarks
                .filter((m) => m.examId === selectedExamId)
                .map((m) => {
                  const stu = data.students.find((s) => s.id === m.studentId);
                  const pct = Math.round((m.marks / m.fullMarks) * 100);
                  const g = calculateGrade(pct);
                  return (
                    <tr key={m.id}>
                      <td className="py-2.5 px-4 font-medium">{stu?.nameBn || '-'}</td>
                      <td className="py-2.5 px-4 text-xs text-slate-700">{m.subject}</td>
                      <td className="py-2.5 px-4 text-right font-bold tabular-nums">{formatNum(m.marks, lang)}</td>
                      <td className="py-2.5 px-4 text-right tabular-nums text-slate-500">{formatNum(m.fullMarks, lang)}</td>
                      <td className="py-2.5 px-4 text-xs font-semibold text-emerald-800">{g.grade} · {g.labelBn}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'setup' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">পরীক্ষার নাম</th>
                <th className="py-3 px-4">টার্ম</th>
                <th className="py-3 px-4">সময়কাল</th>
                <th className="py-3 px-4">অবস্থা</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.exams.map((ex) => (
                <tr key={ex.id}>
                  <td className="py-3 px-4 font-semibold text-slate-900">{ex.nameBn}</td>
                  <td className="py-3 px-4 text-xs">{ex.term}</td>
                  <td className="py-3 px-4 text-xs tabular-nums">{ex.startDate} → {ex.endDate}</td>
                  <td className="py-3 px-4 text-xs font-semibold text-emerald-800">
                    {ex.status === 'published' ? 'প্রকাশিত' : ex.status === 'ongoing' ? 'চলমান' : 'আসন্ন'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Marksheet Print Modal */}
      <Modal open={Boolean(marksheetStuId)} onClose={() => setMarksheetStuId(null)} title="ব্যক্তিগত মার্কশিট / নম্বরপত্র">
        {marksheetStuId && (() => {
          const row = meritRows.find((r) => r.stu.id === marksheetStuId);
          if (!row) return null;
          return (
            <div className="space-y-4">
              <div className="border-2 border-emerald-900 rounded-xl p-6 bg-white">
                <div className="text-center border-b border-slate-200 pb-3 mb-4">
                  <p className="font-arabic text-base text-emerald-900">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                  <h3 className="text-xl font-bold text-slate-900">{data.settings.nameBn}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">একাডেমিক ট্রান্সক্রিপ্ট / মার্কশিট — {currentExam?.nameBn}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                  <p>শিক্ষার্থীর নাম: <strong>{row.stu.nameBn}</strong></p>
                  <p>রোল নং: <strong className="font-mono">{row.stu.roll}</strong></p>
                  <p>পিতার নাম: <strong>{row.stu.fatherName}</strong></p>
                  <p>জামাত: <strong>{classMap[row.stu.classId]}</strong></p>
                </div>
                <table className="w-full text-xs border border-slate-300">
                  <thead className="bg-emerald-900 text-white">
                    <tr>
                      <th className="py-2 px-3 text-left">বিষয় / কিতাব</th>
                      <th className="py-2 px-3 text-right">পূর্ণমান</th>
                      <th className="py-2 px-3 text-right">প্রাপ্ত</th>
                      <th className="py-2 px-3 text-center">গ্রেড</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {row.marks.map((m) => {
                      const g = calculateGrade((m.marks / m.fullMarks) * 100);
                      return (
                        <tr key={m.id}>
                          <td className="py-2 px-3">{m.subject}</td>
                          <td className="py-2 px-3 text-right tabular-nums">{formatNum(m.fullMarks, lang)}</td>
                          <td className="py-2 px-3 text-right font-bold tabular-nums">{formatNum(m.marks, lang)}</td>
                          <td className="py-2 px-3 text-center font-semibold">{g.grade}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 font-bold">
                      <td className="py-2 px-3">মোট ও ফলাফল</td>
                      <td className="py-2 px-3 text-right tabular-nums">{formatNum(row.full, lang)}</td>
                      <td className="py-2 px-3 text-right tabular-nums">{formatNum(row.total, lang)}</td>
                      <td className="py-2 px-3 text-center text-emerald-900">
                        {row.gradeInfo.grade} ({row.gradeInfo.labelBn})
                      </td>
                    </tr>
                  </tfoot>
                </table>
                <div className="mt-8 flex justify-between text-xs text-slate-600">
                  <span>শ্রেণি শিক্ষক</span>
                  <span>মুহতামিমের স্বাক্ষর</span>
                </div>
              </div>
              <div className="flex justify-end gap-2 no-print">
                <button type="button" onClick={() => setMarksheetStuId(null)} className={btnSecondary}>বন্ধ</button>
                <button type="button" onClick={printPage} className={btnPrimary}><Printer className="w-4 h-4" /> প্রিন্ট করুন</button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Add Exam Modal */}
      <Modal open={examModal} onClose={() => setExamModal(false)} title="নতুন পরীক্ষা তৈরি করুন">
        <form onSubmit={handleAddExam} className="space-y-4">
          <div>
            <label className={labelCls}>পরীক্ষার নাম *</label>
            <input required className={inputCls} value={examForm.nameBn} onChange={(e) => setExamForm({ ...examForm, nameBn: e.target.value })} placeholder="যেমন: ২য় সাময়িক পরীক্ষা ২০২৭" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>শুরু</label>
              <input type="date" className={inputCls} value={examForm.startDate} onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>শেষ</label>
              <input type="date" className={inputCls} value={examForm.endDate} onChange={(e) => setExamForm({ ...examForm, endDate: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setExamModal(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ</button>
          </div>
        </form>
      </Modal>

      {/* Add Mark Modal */}
      <Modal open={markModal} onClose={() => setMarkModal(false)} title="পরীক্ষার নম্বর এন্ট্রি">
        <form onSubmit={handleAddMark} className="space-y-4">
          <div>
            <label className={labelCls}>শিক্ষার্থী</label>
            <select className={inputCls} value={markForm.studentId} onChange={(e) => setMarkForm({ ...markForm, studentId: e.target.value })}>
              {data.students.map((s) => <option key={s.id} value={s.id}>{s.nameBn} (রোল: {s.roll})</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>বিষয় / কিতাব *</label>
            <input required className={inputCls} value={markForm.subject} onChange={(e) => setMarkForm({ ...markForm, subject: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>প্রাপ্ত নম্বর</label>
              <input type="number" className={inputCls} value={markForm.marks} onChange={(e) => setMarkForm({ ...markForm, marks: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>পূর্ণমান</label>
              <input type="number" className={inputCls} value={markForm.fullMarks} onChange={(e) => setMarkForm({ ...markForm, fullMarks: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMarkModal(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>নম্বর সংরক্ষণ</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
