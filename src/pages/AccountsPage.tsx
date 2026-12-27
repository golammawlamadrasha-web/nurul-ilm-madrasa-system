import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { FUND_LABELS } from '../i18n';
import { formatTaka, todayISO, uid } from '../utils/format';
import type { Donor, FundType, LedgerEntry } from '../types';
import {
  PageHeader,
  Modal,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
} from '../components/ui/Shared';

export const AccountsPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [tab, setTab] = useState<'ledger' | 'donors' | 'zreport'>('ledger');
  const [fundFilter, setFundFilter] = useState<FundType | 'all'>('all');
  const [entryOpen, setEntryOpen] = useState(false);
  const [donorOpen, setDonorOpen] = useState(false);

  const [entryForm, setEntryForm] = useState({
    type: 'income' as 'income' | 'expense',
    fund: 'general' as FundType,
    category: 'সাধারণ দান',
    description: '',
    amount: 5000,
    paymentMethod: 'cash' as LedgerEntry['paymentMethod'],
    donorName: '',
  });

  const [donorForm, setDonorForm] = useState({
    name: '',
    phone: '',
    address: '',
    fundPreference: 'lillah' as FundType,
    monthlyCommitment: 2000,
  });

  const fundBalances = useMemo(() => {
    const res: Record<FundType, { income: number; expense: number; balance: number }> = {
      general: { income: 0, expense: 0, balance: 0 },
      zakat: { income: 0, expense: 0, balance: 0 },
      lillah: { income: 0, expense: 0, balance: 0 },
      orphan: { income: 0, expense: 0, balance: 0 },
      mosque: { income: 0, expense: 0, balance: 0 },
    };
    data.ledger.forEach((l) => {
      if (l.type === 'income') res[l.fund].income += l.amount;
      else res[l.fund].expense += l.amount;
      res[l.fund].balance = res[l.fund].income - res[l.fund].expense;
    });
    return res;
  }, [data.ledger]);

  const filteredLedger =
    fundFilter === 'all' ? data.ledger : data.ledger.filter((l) => l.fund === fundFilter);

  const totalIncome = data.ledger.filter((l) => l.type === 'income').reduce((s, l) => s + l.amount, 0);
  const totalExpense = data.ledger.filter((l) => l.type === 'expense').reduce((s, l) => s + l.amount, 0);
  const cashBalance = totalIncome - totalExpense;

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryForm.description.trim()) return;
    const rec: LedgerEntry = {
      id: uid('lg'),
      voucherNo: `VCH-${String(data.ledger.length + 1).padStart(3, '0')}`,
      date: todayISO(),
      type: entryForm.type,
      fund: entryForm.fund,
      category: entryForm.category,
      description: entryForm.description.trim(),
      amount: Number(entryForm.amount) || 0,
      paymentMethod: entryForm.paymentMethod,
      donorName: entryForm.donorName || undefined,
    };
    updateData((prev) => ({ ...prev, ledger: [rec, ...prev.ledger] }));
    setEntryOpen(false);
  };

  const handleAddDonor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorForm.name.trim()) return;
    const d: Donor = {
      id: uid('dn'),
      name: donorForm.name.trim(),
      phone: donorForm.phone,
      address: donorForm.address,
      fundPreference: donorForm.fundPreference,
      totalDonated: 0,
      lastDonationDate: todayISO(),
      monthlyCommitment: Number(donorForm.monthlyCommitment) || 0,
    };
    updateData((prev) => ({ ...prev, donors: [d, ...prev.donors] }));
    setDonorOpen(false);
  };

  return (
    <div>
      <PrintHeader title="আয়-ব্যয় লেজার ও তহবিল প্রতিবেদন (Z-রিপোর্ট)" />
      <PageHeader
        title="হিসাব ও শরিয়াহ-সম্মত ফান্ডসমূহ"
        subtitle="সাধারণ, যাকাত, লিল্লাহ, এতিম ও মসজিদ তহবিল আলাদা লেজার, দাতা তালিকা ও Z-রিপোর্ট"
        showPrint
        actions={
          <div className="flex gap-2">
            <button type="button" onClick={() => setDonorOpen(true)} className={btnSecondary}>
              + নতুন দাতা
            </button>
            <button type="button" onClick={() => setEntryOpen(true)} className={btnPrimary}>
              <Plus className="w-4 h-4" /> আয় / ব্যয় এন্ট্রি
            </button>
          </div>
        }
      />

      {/* Fund Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <div className="bg-[#064E3B] text-white rounded-xl p-4">
          <p className="text-xs text-emerald-200">মোট ক্যাশ ব্যালেন্স</p>
          <p className="text-lg font-bold tabular-nums mt-1">{formatTaka(cashBalance, lang)}</p>
        </div>
        {(['general', 'zakat', 'lillah', 'orphan', 'mosque'] as FundType[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFundFilter(fundFilter === f ? 'all' : f)}
            className={`text-left bg-white rounded-xl p-4 border transition-colors cursor-pointer ${
              fundFilter === f ? 'border-emerald-700 ring-2 ring-emerald-600/15' : 'border-slate-200 hover:border-emerald-300'
            }`}
          >
            <p className="text-xs text-slate-500 truncate">{FUND_LABELS[f][lang]}</p>
            <p className="text-lg font-bold text-slate-900 tabular-nums mt-1">
              {formatTaka(fundBalances[f].balance, lang)}
            </p>
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="no-print flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1 mb-4 w-fit">
        {[
          { k: 'ledger', label: 'আয়-ব্যয় লেজার' },
          { k: 'donors', label: 'দাতা ও স্পনসর তালিকা' },
          { k: 'zreport', label: 'মাসিক ও Z-রিপোর্ট' },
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

      {tab === 'ledger' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">ভাউচার</th>
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4">তহবিল</th>
                  <th className="py-3 px-4">বিবরণ ও খাত</th>
                  <th className="py-3 px-4">ধরন</th>
                  <th className="py-3 px-4 text-right">পরিমাণ</th>
                  <th className="py-3 px-4 text-right no-print">মুছুন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLedger.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">{l.voucherNo}</td>
                    <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{l.date}</td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-700">{FUND_LABELS[l.fund][lang]}</td>
                    <td className="py-3 px-4">
                      <p className="text-sm font-medium text-slate-900">{l.description}</p>
                      <p className="text-xs text-slate-400">{l.category} {l.donorName ? `· দাতা: ${l.donorName}` : ''}</p>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      <span className={l.type === 'income' ? 'text-emerald-700' : 'text-rose-700'}>
                        {l.type === 'income' ? 'আয়' : 'ব্যয়'}
                      </span>
                    </td>
                    <td className={`py-3 px-4 text-right font-bold tabular-nums text-xs sm:text-sm ${l.type === 'income' ? 'text-emerald-800' : 'text-rose-700'}`}>
                      {l.type === 'income' ? '+' : '-'}{formatTaka(l.amount, lang)}
                    </td>
                    <td className="py-3 px-4 text-right no-print">
                      <button
                        type="button"
                        onClick={() => updateData((prev) => ({ ...prev, ledger: prev.ledger.filter((x) => x.id !== l.id) }))}
                        className="p-1.5 text-slate-400 hover:text-rose-700 rounded-lg cursor-pointer"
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

      {tab === 'donors' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-3 px-4">দাতার নাম</th>
                <th className="py-3 px-4">ফোন ও ঠিকানা</th>
                <th className="py-3 px-4">পছন্দের তহবিল</th>
                <th className="py-3 px-4 text-right">মাসিক অঙ্গীকার</th>
                <th className="py-3 px-4 text-right">মোট দান</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.donors.map((d) => (
                <tr key={d.id}>
                  <td className="py-3 px-4 font-semibold text-slate-900">{d.name}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{d.phone} · {d.address}</td>
                  <td className="py-3 px-4 text-xs">{FUND_LABELS[d.fundPreference][lang]}</td>
                  <td className="py-3 px-4 text-right text-xs tabular-nums">{formatTaka(d.monthlyCommitment, lang)}</td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-800 tabular-nums">{formatTaka(d.totalDonated, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'zreport' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">সমন্বিত Z-রিপোর্ট (তহবিল ভিত্তিক সারসংক্ষেপ)</h3>
              <p className="text-xs text-slate-500">তারিখ: {todayISO()}</p>
            </div>
            <p className="text-base font-bold text-emerald-900 tabular-nums">
              নিট স্থিতি: {formatTaka(cashBalance, lang)}
            </p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-600 text-left">
                <th className="py-2.5">তহবিল</th>
                <th className="py-2.5 text-right">মোট আয়</th>
                <th className="py-2.5 text-right">মোট ব্যয়</th>
                <th className="py-2.5 text-right">অবশিষ্ট ব্যালেন্স</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(['general', 'zakat', 'lillah', 'orphan', 'mosque'] as FundType[]).map((f) => (
                <tr key={f}>
                  <td className="py-2.5 font-semibold">{FUND_LABELS[f][lang]}</td>
                  <td className="py-2.5 text-right text-emerald-700 tabular-nums">{formatTaka(fundBalances[f].income, lang)}</td>
                  <td className="py-2.5 text-right text-rose-700 tabular-nums">{formatTaka(fundBalances[f].expense, lang)}</td>
                  <td className="py-2.5 text-right font-bold tabular-nums">{formatTaka(fundBalances[f].balance, lang)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-300 font-bold">
                <td className="py-3">সর্বমোট</td>
                <td className="py-3 text-right text-emerald-800 tabular-nums">{formatTaka(totalIncome, lang)}</td>
                <td className="py-3 text-right text-rose-700 tabular-nums">{formatTaka(totalExpense, lang)}</td>
                <td className="py-3 text-right text-slate-900 tabular-nums">{formatTaka(cashBalance, lang)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Entry Modal */}
      <Modal open={entryOpen} onClose={() => setEntryOpen(false)} title="নতুন আয় / ব্যয় এন্ট্রি">
        <form onSubmit={handleAddEntry} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>ধরন</label>
              <select className={inputCls} value={entryForm.type} onChange={(e) => setEntryForm({ ...entryForm, type: e.target.value as 'income' | 'expense' })}>
                <option value="income">আয় (Income)</option>
                <option value="expense">ব্যয় (Expense)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>তহবিল</label>
              <select className={inputCls} value={entryForm.fund} onChange={(e) => setEntryForm({ ...entryForm, fund: e.target.value as FundType })}>
                {(['general', 'zakat', 'lillah', 'orphan', 'mosque'] as FundType[]).map((f) => (
                  <option key={f} value={f}>{FUND_LABELS[f].bn}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>খাত</label>
              <input className={inputCls} value={entryForm.category} onChange={(e) => setEntryForm({ ...entryForm, category: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>টাকার পরিমাণ (৳)</label>
              <input type="number" required className={inputCls} value={entryForm.amount} onChange={(e) => setEntryForm({ ...entryForm, amount: Number(e.target.value) })} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>বিবরণ *</label>
              <input required className={inputCls} value={entryForm.description} onChange={(e) => setEntryForm({ ...entryForm, description: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>মাধ্যম</label>
              <select className={inputCls} value={entryForm.paymentMethod} onChange={(e) => setEntryForm({ ...entryForm, paymentMethod: e.target.value as LedgerEntry['paymentMethod'] })}>
                <option value="cash">নগদ</option>
                <option value="bkash">বিকাশ</option>
                <option value="nagad">নগদ অ্যাপ</option>
                <option value="bank">ব্যাংক</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>দাতার নাম (ঐচ্ছিক)</label>
              <input className={inputCls} value={entryForm.donorName} onChange={(e) => setEntryForm({ ...entryForm, donorName: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEntryOpen(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ করুন</button>
          </div>
        </form>
      </Modal>

      {/* Donor Modal */}
      <Modal open={donorOpen} onClose={() => setDonorOpen(false)} title="নতুন দাতা যুক্ত করুন">
        <form onSubmit={handleAddDonor} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelCls}>দাতার নাম *</label>
              <input required className={inputCls} value={donorForm.name} onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>ফোন</label>
              <input className={inputCls} value={donorForm.phone} onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>পছন্দের ফান্ড</label>
              <select className={inputCls} value={donorForm.fundPreference} onChange={(e) => setDonorForm({ ...donorForm, fundPreference: e.target.value as FundType })}>
                {(['general', 'zakat', 'lillah', 'orphan', 'mosque'] as FundType[]).map((f) => (
                  <option key={f} value={f}>{FUND_LABELS[f].bn}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>মাসিক অঙ্গীকার (৳)</label>
              <input type="number" className={inputCls} value={donorForm.monthlyCommitment} onChange={(e) => setDonorForm({ ...donorForm, monthlyCommitment: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>ঠিকানা</label>
              <input className={inputCls} value={donorForm.address} onChange={(e) => setDonorForm({ ...donorForm, address: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDonorOpen(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ করুন</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
