import React, { useState } from 'react';
import { Plus, Printer, Check, X, Trash2 } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { formatNum, formatTaka, todayISO, currentMonthISO, uid, printPage } from '../utils/format';
import type { PayrollRecord, Staff } from '../types';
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

export const TeachersPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [tab, setTab] = useState<'list' | 'attendance' | 'leave' | 'payroll'>('list');
  const [modalOpen, setModalOpen] = useState(false);
  const [payslip, setPayslip] = useState<PayrollRecord | null>(null);
  const today = todayISO();
  const currentMonth = currentMonthISO();

  const [form, setForm] = useState({
    nameBn: '',
    nameEn: '',
    designation: 'সহকারী শিক্ষক',
    phone: '',
    qualification: 'দাওরায়ে হাদিস',
    basicSalary: 15000,
    allowance: 2000,
  });

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameBn.trim()) return;
    const emp: Staff = {
      id: uid('stf'),
      empId: `EMP-${String(data.staff.length + 1).padStart(3, '0')}`,
      nameBn: form.nameBn.trim(),
      nameEn: form.nameEn.trim() || form.nameBn.trim(),
      designation: form.designation,
      departmentId: 'kitab',
      phone: form.phone,
      email: '',
      qualification: form.qualification,
      joinDate: today,
      basicSalary: Number(form.basicSalary) || 0,
      allowance: Number(form.allowance) || 0,
      status: 'active',
      assignedClasses: [],
    };
    updateData((prev) => ({ ...prev, staff: [...prev.staff, emp] }));
    setModalOpen(false);
  };

  const setStaffAtt = (staffId: string, status: 'present' | 'absent' | 'late' | 'leave') => {
    updateData((prev) => {
      const rest = prev.staffAttendance.filter((a) => !(a.date === today && a.staffId === staffId));
      return {
        ...prev,
        staffAttendance: [...rest, { id: uid('sa'), date: today, staffId, status }],
      };
    });
  };

  const paySalary = (pr: PayrollRecord) => {
    const stf = data.staff.find((s) => s.id === pr.staffId);
    updateData((prev) => ({
      ...prev,
      payrolls: prev.payrolls.map((p) =>
        p.id === pr.id ? { ...p, status: 'paid', paidDate: today } : p
      ),
      ledger: [
        {
          id: uid('lg'),
          voucherNo: `VCH-${prev.ledger.length + 1}`,
          date: today,
          type: 'expense',
          fund: 'general',
          category: 'শিক্ষক-কর্মচারী বেতন',
          description: `বেতন পরিশোধ: ${stf?.nameBn || pr.staffId} (${pr.month})`,
          amount: pr.netPay,
          paymentMethod: 'cash',
        },
        ...prev.ledger,
      ],
    }));
  };

  const generateMonthlyPayroll = () => {
    const existingIds = new Set(
      data.payrolls.filter((p) => p.month === currentMonth).map((p) => p.staffId)
    );
    const additions: PayrollRecord[] = data.staff
      .filter((s) => !existingIds.has(s.id))
      .map((s) => ({
        id: uid('pr'),
        staffId: s.id,
        month: currentMonth,
        basic: s.basicSalary,
        allowance: s.allowance,
        deduction: 0,
        netPay: s.basicSalary + s.allowance,
        status: 'pending',
      }));
    if (additions.length > 0) {
      updateData((prev) => ({ ...prev, payrolls: [...additions, ...prev.payrolls] }));
    }
  };

  return (
    <div>
      <PrintHeader title="শিক্ষক ও কর্মচারী তালিকা / বেতন শিট" />
      <PageHeader
        title="শিক্ষক ও কর্মচারী ব্যবস্থাপনা"
        subtitle="প্রোফাইল, হাজিরা, ছুটির আবেদন ও মাসিক বেতন/পে-স্লিপ প্রিন্ট"
        showPrint
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" /> নতুন শিক্ষক/কর্মচারী
          </button>
        }
      />

      {/* Tabs */}
      <div className="no-print flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1 mb-5 w-fit">
        {[
          { k: 'list', label: 'শিক্ষক তালিকা' },
          { k: 'attendance', label: 'দৈনিক হাজিরা' },
          { k: 'leave', label: 'ছুটির আবেদন' },
          { k: 'payroll', label: 'বেতন ও পে-স্লিপ' },
        ].map((item) => (
          <button
            key={item.k}
            type="button"
            onClick={() => setTab(item.k as typeof tab)}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${
              tab === item.k ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'list' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">আইডি</th>
                  <th className="py-3 px-4">নাম ও যোগ্যতা</th>
                  <th className="py-3 px-4">পদবি</th>
                  <th className="py-3 px-4">ফোন</th>
                  <th className="py-3 px-4 text-right">মোট বেতন</th>
                  <th className="py-3 px-4 text-right no-print">মুছুন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.staff.map((stf) => (
                  <tr key={stf.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">{stf.empId}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{stf.nameBn}</p>
                      <p className="text-xs text-slate-400">{stf.qualification}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{stf.designation}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">{stf.phone}</td>
                    <td className="py-3 px-4 text-right text-xs font-bold text-emerald-900 tabular-nums">
                      {formatTaka(stf.basicSalary + stf.allowance, lang)}
                    </td>
                    <td className="py-3 px-4 text-right no-print">
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            staff: prev.staff.filter((s) => s.id !== stf.id),
                          }))
                        }
                        className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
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
      )}

      {tab === 'attendance' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
            আজকের তারিখ: {today}
          </div>
          <div className="divide-y divide-slate-100">
            {data.staff.map((stf) => {
              const rec = data.staffAttendance.find((a) => a.date === today && a.staffId === stf.id);
              const status = rec?.status || 'present';
              return (
                <div key={stf.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-slate-900">{stf.nameBn}</p>
                    <p className="text-xs text-slate-500">{stf.designation}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['present', 'late', 'absent', 'leave'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStaffAtt(stf.id, s)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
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

      {tab === 'leave' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">শিক্ষক / কর্মচারী</th>
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4">কারণ</th>
                  <th className="py-3 px-4">অবস্থা</th>
                  <th className="py-3 px-4 text-right">সিদ্ধান্ত</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.leaveRequests.map((lv) => {
                  const stf = data.staff.find((s) => s.id === lv.staffId);
                  return (
                    <tr key={lv.id}>
                      <td className="py-3 px-4 font-medium text-slate-900">{stf?.nameBn || '-'}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{lv.fromDate} → {lv.toDate}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{lv.reason}</td>
                      <td className="py-3 px-4">
                        <StatusLabel
                          tone={lv.status === 'approved' ? 'green' : lv.status === 'rejected' ? 'red' : 'amber'}
                        >
                          {lv.status === 'approved' ? 'অনুমোদিত' : lv.status === 'rejected' ? 'বাতিল' : 'অপেক্ষমাণ'}
                        </StatusLabel>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                        {lv.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateData((prev) => ({
                                  ...prev,
                                  leaveRequests: prev.leaveRequests.map((item) =>
                                    item.id === lv.id ? { ...item, status: 'approved' } : item
                                  ),
                                }))
                              }
                              className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateData((prev) => ({
                                  ...prev,
                                  leaveRequests: prev.leaveRequests.map((item) =>
                                    item.id === lv.id ? { ...item, status: 'rejected' } : item
                                  ),
                                }))
                              }
                              className="p-1.5 bg-rose-50 text-rose-700 rounded-lg hover:bg-rose-100 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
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

      {tab === 'payroll' && (
        <div className="space-y-4">
          <div className="flex justify-end no-print">
            <button type="button" onClick={generateMonthlyPayroll} className={btnSecondary}>
              চলতি মাসের বেতন শিট তৈরি ({currentMonth})
            </button>
          </div>
          <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                    <th className="py-3 px-4">শিক্ষক / কর্মচারী</th>
                    <th className="py-3 px-4">মাস</th>
                    <th className="py-3 px-4 text-right">মূল বেতন</th>
                    <th className="py-3 px-4 text-right">ভাতা</th>
                    <th className="py-3 px-4 text-right">কর্তন</th>
                    <th className="py-3 px-4 text-right">নীট প্রদেয়</th>
                    <th className="py-3 px-4">অবস্থা</th>
                    <th className="py-3 px-4 text-right no-print">কার্যক্রম</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.payrolls.map((pr) => {
                    const stf = data.staff.find((s) => s.id === pr.staffId);
                    return (
                      <tr key={pr.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-semibold text-slate-900">{stf?.nameBn || '-'}</td>
                        <td className="py-3 px-4 text-xs font-mono text-slate-500">{pr.month}</td>
                        <td className="py-3 px-4 text-right text-xs tabular-nums">{formatNum(pr.basic, lang)}</td>
                        <td className="py-3 px-4 text-right text-xs tabular-nums">{formatNum(pr.allowance, lang)}</td>
                        <td className="py-3 px-4 text-right text-xs tabular-nums text-rose-600">{formatNum(pr.deduction, lang)}</td>
                        <td className="py-3 px-4 text-right text-xs font-bold tabular-nums text-emerald-900">
                          {formatTaka(pr.netPay, lang)}
                        </td>
                        <td className="py-3 px-4">
                          <StatusLabel tone={pr.status === 'paid' ? 'green' : 'amber'}>
                            {pr.status === 'paid' ? 'পরিশোধিত' : 'বকেয়া'}
                          </StatusLabel>
                        </td>
                        <td className="py-3 px-4 text-right no-print whitespace-nowrap space-x-1">
                          {pr.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => paySalary(pr)}
                              className="px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                            >
                              পরিশোধ করুন
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setPayslip(pr)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                            title="পে-স্লিপ প্রিন্ট"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="নতুন শিক্ষক / কর্মচারী">
        <form onSubmit={handleAddStaff} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>নাম (বাংলা) *</label>
              <input required className={inputCls} value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>পদবি</label>
              <input className={inputCls} value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>যোগ্যতা</label>
              <input className={inputCls} value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>মোবাইল নম্বর</label>
              <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>মূল বেতন (৳)</label>
              <input type="number" className={inputCls} value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>ভাতা (৳)</label>
              <input type="number" className={inputCls} value={form.allowance} onChange={(e) => setForm({ ...form, allowance: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ করুন</button>
          </div>
        </form>
      </Modal>

      {/* Payslip Modal */}
      <Modal open={Boolean(payslip)} onClose={() => setPayslip(null)} title="বেতন পে-স্লিপ">
        {payslip && (() => {
          const stf = data.staff.find((s) => s.id === payslip.staffId);
          return (
            <div className="space-y-4">
              <div className="border-2 border-emerald-900 rounded-xl p-6 bg-white">
                <div className="text-center border-b border-slate-200 pb-3 mb-4">
                  <h3 className="text-lg font-bold text-slate-900">{data.settings.nameBn}</h3>
                  <p className="text-xs text-slate-500">বেতন পে-স্লিপ · মাস: {payslip.month}</p>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="flex justify-between"><span>নাম:</span><strong>{stf?.nameBn}</strong></p>
                  <p className="flex justify-between"><span>পদবি:</span><span>{stf?.designation}</span></p>
                  <p className="flex justify-between border-t border-slate-100 pt-2"><span>মূল বেতন:</span><span className="tabular-nums">{formatTaka(payslip.basic, lang)}</span></p>
                  <p className="flex justify-between"><span>ভাতা:</span><span className="tabular-nums">{formatTaka(payslip.allowance, lang)}</span></p>
                  <p className="flex justify-between text-rose-700"><span>কর্তন:</span><span className="tabular-nums">{formatTaka(payslip.deduction, lang)}</span></p>
                  <p className="flex justify-between border-t border-slate-300 pt-2 font-bold text-emerald-900">
                    <span>মোট প্রদেয়:</span><span className="tabular-nums">{formatTaka(payslip.netPay, lang)}</span>
                  </p>
                </div>
                <div className="mt-8 flex justify-between text-xs text-slate-500">
                  <span>গ্রহীতার স্বাক্ষর</span>
                  <span>মুহতামিমের স্বাক্ষর</span>
                </div>
              </div>
              <div className="flex justify-end gap-2 no-print">
                <button type="button" onClick={() => setPayslip(null)} className={btnSecondary}>বন্ধ</button>
                <button type="button" onClick={printPage} className={btnPrimary}><Printer className="w-4 h-4" /> প্রিন্ট</button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
};
