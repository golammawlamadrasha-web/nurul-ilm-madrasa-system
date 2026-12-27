import React, { useMemo, useState } from 'react';
import { Plus, Printer } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { FUND_LABELS } from '../i18n';
import { formatNum, formatTaka, todayISO, currentMonthISO, uid, printPage } from '../utils/format';
import type { FundType, VoucherEntry } from '../types';
import {
  PageHeader,
  Modal,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  PrintHeader,
} from '../components/ui/Shared';

// 1. Vouchers + Ledger (Khatiyan) + Trial Balance + Balance Sheet + Fixed Assets
export const AccountingProPage: React.FC = () => {
  const { data, updateData, lang, logActivity } = useMadrasaStore();
  const [tab, setTab] = useState<'vouchers' | 'khatiyan' | 'trial' | 'balance' | 'assets'>('vouchers');
  const [vModal, setVModal] = useState(false);
  const [aModal, setAModal] = useState(false);
  const [printVoucher, setPrintVoucher] = useState<VoucherEntry | null>(null);

  const [vForm, setVForm] = useState({
    voucherType: 'debit' as VoucherEntry['voucherType'],
    accountHead: 'মাদ্রাসা রক্ষণাবেক্ষণ',
    description: '',
    amount: 5000,
    fund: 'general' as FundType,
  });

  const [aForm, setAForm] = useState({
    name: '',
    category: 'আসবাবপত্র',
    purchaseValue: 50000,
    depreciationRate: 10,
    location: 'প্রধান ভবন',
  });

  const totalIncome = data.ledger.filter((l) => l.type === 'income').reduce((s, l) => s + l.amount, 0);
  const totalExpense = data.ledger.filter((l) => l.type === 'expense').reduce((s, l) => s + l.amount, 0);
  const cashBalance = totalIncome - totalExpense;
  const totalAssets = data.fixedAssets.reduce((s, a) => s + a.purchaseValue, 0);
  const totalDues = data.students.reduce((s, st) => s + st.monthlyDue, 0);
  const loanTakenNet = data.loans
    .filter((l) => l.direction === 'taken')
    .reduce((s, l) => s + (l.txnType === 'receive' ? l.amount : -l.amount), 0);

  const khatiyanGroups = useMemo(() => {
    const map: Record<string, { income: number; expense: number }> = {};
    data.ledger.forEach((l) => {
      if (!map[l.category]) map[l.category] = { income: 0, expense: 0 };
      if (l.type === 'income') map[l.category].income += l.amount;
      else map[l.category].expense += l.amount;
    });
    return Object.entries(map);
  }, [data.ledger]);

  const handleSaveVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vForm.description.trim()) return;
    const prefix = vForm.voucherType === 'debit' ? 'DV' : vForm.voucherType === 'credit' ? 'CV' : 'JV';
    const vc: VoucherEntry = {
      id: uid('vc'),
      voucherNo: `${prefix}-${String(data.vouchers.length + 1).padStart(3, '0')}`,
      date: todayISO(),
      ...vForm,
      approvedBy: 'মুহতামিম',
    };
    updateData((p) => ({ ...p, vouchers: [vc, ...p.vouchers] }));
    logActivity(`ভাউচার তৈরি: ${vc.voucherNo} (${vForm.amount}৳)`, 'ভাউচার ও ব্যালেন্স শিট');
    setVModal(false);
    setPrintVoucher(vc);
  };

  return (
    <div className="space-y-5">
      <PrintHeader title="ভাউচার, খতিয়ান, রেওয়ামিল ও উদ্বৃত্তপত্র" />
      <PageHeader
        title="ভাউচার, খতিয়ান ও ব্যালেন্স শিট"
        subtitle="ডেবিট/ক্রেডিট/জার্নাল ভাউচার, খতিয়ান, রেওয়ামিল, উদ্বৃত্তপত্র ও স্থায়ী সম্পদ হিসাব"
        showPrint
        actions={
          <div className="flex gap-2">
            <button type="button" onClick={() => setAModal(true)} className={btnSecondary}>+ স্থায়ী সম্পদ</button>
            <button type="button" onClick={() => setVModal(true)} className={btnPrimary}><Plus className="w-4 h-4" /> নতুন ভাউচার</button>
          </div>
        }
      />

      <div className="no-print flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit">
        {[
          { k: 'vouchers', label: 'ভাউচার সমূহ' },
          { k: 'khatiyan', label: 'খতিয়ান (Ledger)' },
          { k: 'trial', label: 'রেওয়ামিল (Trial Balance)' },
          { k: 'balance', label: 'উদ্বৃত্তপত্র (Balance Sheet)' },
          { k: 'assets', label: 'স্থায়ী সম্পদ' },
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

      {tab === 'vouchers' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
              <th className="py-3 px-4">ভাউচার নং</th><th className="py-3 px-4">ধরন</th><th className="py-3 px-4">খাত ও বিবরণ</th><th className="py-3 px-4 text-right">পরিমাণ</th><th className="py-3 px-4 text-right no-print">প্রিন্ট</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.vouchers.map((vc) => (
                <tr key={vc.id}>
                  <td className="py-3 px-4 font-mono text-xs font-semibold">{vc.voucherNo}<p className="text-[11px] font-sans text-slate-400">{vc.date}</p></td>
                  <td className="py-3 px-4 text-xs font-semibold uppercase text-emerald-900">
                    {vc.voucherType === 'debit' ? 'ডেবিট' : vc.voucherType === 'credit' ? 'ক্রেডিট' : 'জার্নাল'}
                  </td>
                  <td className="py-3 px-4 text-xs"><p className="font-semibold text-slate-900">{vc.accountHead}</p><p className="text-slate-500">{vc.description} · {FUND_LABELS[vc.fund][lang]}</p></td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums">{formatTaka(vc.amount, lang)}</td>
                  <td className="py-3 px-4 text-right no-print"><button type="button" onClick={() => setPrintVoucher(vc)} className="p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer"><Printer className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'khatiyan' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
              <th className="py-3 px-4">হিসাবের খাত (ক্যাটাগরি)</th><th className="py-3 px-4 text-right">মোট জমা (ক্রেডিট)</th><th className="py-3 px-4 text-right">মোট খরচ (ডেবিট)</th><th className="py-3 px-4 text-right">স্থিতি</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {khatiyanGroups.map(([cat, vals]) => (
                <tr key={cat}>
                  <td className="py-3 px-4 font-semibold">{cat}</td>
                  <td className="py-3 px-4 text-right text-emerald-700 tabular-nums">{formatTaka(vals.income, lang)}</td>
                  <td className="py-3 px-4 text-right text-rose-700 tabular-nums">{formatTaka(vals.expense, lang)}</td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums">{formatTaka(vals.income - vals.expense, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'trial' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
              <th className="py-3 px-4">হিসাবের শিরোনাম</th><th className="py-3 px-4 text-right">ডেবিট (৳)</th><th className="py-3 px-4 text-right">ক্রেডিট (৳)</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              <tr><td className="py-3 px-4 font-medium">হাতে নগদ / ব্যাংক স্থিতি</td><td className="py-3 px-4 text-right tabular-nums">{formatTaka(cashBalance, lang)}</td><td className="py-3 px-4 text-right">-</td></tr>
              <tr><td className="py-3 px-4 font-medium">মোট খরচসমূহ</td><td className="py-3 px-4 text-right tabular-nums">{formatTaka(totalExpense, lang)}</td><td className="py-3 px-4 text-right">-</td></tr>
              <tr><td className="py-3 px-4 font-medium">মোট আয় ও অনুদান</td><td className="py-3 px-4 text-right">-</td><td className="py-3 px-4 text-right tabular-nums">{formatTaka(totalIncome, lang)}</td></tr>
            </tbody>
            <tfoot>
              <tr className="bg-emerald-50 font-bold">
                <td className="py-3 px-4">রেওয়ামিল যোগফল</td>
                <td className="py-3 px-4 text-right tabular-nums text-emerald-900">{formatTaka(cashBalance + totalExpense, lang)}</td>
                <td className="py-3 px-4 text-right tabular-nums text-emerald-900">{formatTaka(totalIncome, lang)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {tab === 'balance' && (
        <div className="print-surface grid md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-bold text-emerald-900 border-b border-slate-200 pb-2 mb-3">সম্পদসমূহ (Assets)</h3>
            <div className="space-y-2 text-sm">
              <p className="flex justify-between"><span>ক্যাশ ও ব্যাংক স্থিতি:</span><strong className="tabular-nums">{formatTaka(cashBalance, lang)}</strong></p>
              <p className="flex justify-between"><span>প্রাপ্য ফি (বকেয়া):</span><strong className="tabular-nums">{formatTaka(totalDues, lang)}</strong></p>
              <p className="flex justify-between"><span>স্থায়ী সম্পদ (ক্রয়মূল্য):</span><strong className="tabular-nums">{formatTaka(totalAssets, lang)}</strong></p>
              <p className="flex justify-between border-t border-slate-300 pt-2 font-bold text-emerald-900"><span>মোট সম্পদ:</span><span className="tabular-nums">{formatTaka(cashBalance + totalDues + totalAssets, lang)}</span></p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-bold text-rose-900 border-b border-slate-200 pb-2 mb-3">দায় ও তহবিল (Liabilities & Equity)</h3>
            <div className="space-y-2 text-sm">
              <p className="flex justify-between"><span>গৃহীত ঋণ (কর্জে হাসানা বকেয়া):</span><strong className="tabular-nums">{formatTaka(Math.max(0, loanTakenNet), lang)}</strong></p>
              <p className="flex justify-between"><span>মোট তহবিল ও মূলধন:</span><strong className="tabular-nums">{formatTaka(cashBalance + totalDues + totalAssets - Math.max(0, loanTakenNet), lang)}</strong></p>
              <p className="flex justify-between border-t border-slate-300 pt-2 font-bold text-slate-900"><span>মোট দায় ও তহবিল:</span><span className="tabular-nums">{formatTaka(cashBalance + totalDues + totalAssets, lang)}</span></p>
            </div>
          </div>
        </div>
      )}

      {tab === 'assets' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
              <th className="py-3 px-4">সম্পদের নাম</th><th className="py-3 px-4">বিভাগ ও স্থান</th><th className="py-3 px-4 text-right">ক্রয়মূল্য</th><th className="py-3 px-4 text-right">বার্ষিক অবচয় (%)</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.fixedAssets.map((fa) => (
                <tr key={fa.id}>
                  <td className="py-3 px-4 font-semibold">{fa.name}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{fa.category} · {fa.location}</td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums">{formatTaka(fa.purchaseValue, lang)}</td>
                  <td className="py-3 px-4 text-right tabular-nums text-xs">{formatNum(fa.depreciationRate, lang)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={vModal} onClose={() => setVModal(false)} title="নতুন ভাউচার তৈরি">
        <form onSubmit={handleSaveVoucher} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>ভাউচার ধরন</label>
              <select className={inputCls} value={vForm.voucherType} onChange={(e) => setVForm({ ...vForm, voucherType: e.target.value as VoucherEntry['voucherType'] })}>
                <option value="debit">ডেবিট (ব্যয়)</option><option value="credit">ক্রেডিট (আয়)</option><option value="journal">জার্নাল (সমন্বয়)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>তহবিল</label>
              <select className={inputCls} value={vForm.fund} onChange={(e) => setVForm({ ...vForm, fund: e.target.value as FundType })}>
                {(['general', 'zakat', 'lillah', 'orphan', 'mosque'] as FundType[]).map((f) => <option key={f} value={f}>{FUND_LABELS[f].bn}</option>)}
              </select>
            </div>
          </div>
          <div><label className={labelCls}>হিসাবের খাত</label><input className={inputCls} value={vForm.accountHead} onChange={(e) => setVForm({ ...vForm, accountHead: e.target.value })} /></div>
          <div><label className={labelCls}>বিবরণ *</label><input required className={inputCls} value={vForm.description} onChange={(e) => setVForm({ ...vForm, description: e.target.value })} /></div>
          <div><label className={labelCls}>টাকার পরিমাণ (৳)</label><input type="number" required className={inputCls} value={vForm.amount} onChange={(e) => setVForm({ ...vForm, amount: Number(e.target.value) })} /></div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setVModal(false)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>সংরক্ষণ</button></div>
        </form>
      </Modal>

      <Modal open={aModal} onClose={() => setAModal(false)} title="নতুন স্থায়ী সম্পদ">
        <form onSubmit={(e) => {
          e.preventDefault();
          if (!aForm.name.trim()) return;
          updateData((p) => ({ ...p, fixedAssets: [{ id: uid('fa'), purchaseDate: todayISO(), ...aForm }, ...p.fixedAssets] }));
          setAModal(false);
        }} className="space-y-3">
          <div><label className={labelCls}>সম্পদের নাম *</label><input required className={inputCls} value={aForm.name} onChange={(e) => setAForm({ ...aForm, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>বিভাগ</label><input className={inputCls} value={aForm.category} onChange={(e) => setAForm({ ...aForm, category: e.target.value })} /></div>
            <div><label className={labelCls}>স্থান</label><input className={inputCls} value={aForm.location} onChange={(e) => setAForm({ ...aForm, location: e.target.value })} /></div>
            <div><label className={labelCls}>ক্রয়মূল্য (৳)</label><input type="number" className={inputCls} value={aForm.purchaseValue} onChange={(e) => setAForm({ ...aForm, purchaseValue: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>অবচয় হার (%)</label><input type="number" className={inputCls} value={aForm.depreciationRate} onChange={(e) => setAForm({ ...aForm, depreciationRate: Number(e.target.value) })} /></div>
          </div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setAModal(false)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>সংরক্ষণ</button></div>
        </form>
      </Modal>

      <Modal open={Boolean(printVoucher)} onClose={() => setPrintVoucher(null)} title="ভাউচার প্রিন্ট">
        {printVoucher && (
          <div className="space-y-4">
            <div className="border-2 border-emerald-900 rounded-xl p-6 bg-white">
              <div className="text-center border-b border-slate-200 pb-3 mb-4">
                <h3 className="text-lg font-bold">{data.settings.nameBn}</h3>
                <p className="text-xs font-semibold text-emerald-900 uppercase">{printVoucher.voucherType} VOUCHER · {printVoucher.voucherNo}</p>
              </div>
              <div className="text-sm space-y-2">
                <p>তারিখ: <strong>{printVoucher.date}</strong></p>
                <p>খাত: <strong>{printVoucher.accountHead}</strong></p>
                <p>তহবিল: <strong>{FUND_LABELS[printVoucher.fund].bn}</strong></p>
                <p>বিবরণ: {printVoucher.description}</p>
                <p className="text-lg font-bold text-emerald-900 pt-2 border-t border-slate-200">মোট: {formatTaka(printVoucher.amount, lang)}</p>
              </div>
              <div className="mt-8 flex justify-between text-xs text-slate-500"><span>হিসাবরক্ষক</span><span>অনুমোদনকারী: {printVoucher.approvedBy}</span></div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={printPage} className={btnPrimary}><Printer className="w-4 h-4" /> প্রিন্ট</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// 2. Loan Account (Qarz-e-Hasana)
export const LoansPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [form, setForm] = useState({ personName: '', phone: '', direction: 'taken' as 'taken' | 'given', txnType: 'receive' as 'receive' | 'repay', amount: 10000, note: '' });
  const netTaken = data.loans.filter((l) => l.direction === 'taken').reduce((s, l) => s + (l.txnType === 'receive' ? l.amount : -l.amount), 0);
  const netGiven = data.loans.filter((l) => l.direction === 'given').reduce((s, l) => s + (l.txnType === 'receive' ? l.amount : -l.amount), 0);

  return (
    <div className="space-y-5">
      <PrintHeader title="ঋণ ও কর্জে হাসানা লেজার" />
      <PageHeader title="ঋণ ও কর্জে হাসানা হিসাব" subtitle="ঋণ গ্রহণ, অগ্রিম প্রদান এবং কিস্তি পরিশোধের হিসাব" showPrint />
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">মাদ্রাসার দেনা (গৃহীত কর্জ বকেয়া)</p><p className="text-xl font-bold text-rose-700 tabular-nums">{formatTaka(netTaken, lang)}</p></div>
        <div className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">পাওনা (প্রদত্ত অগ্রিম)</p><p className="text-xl font-bold text-emerald-800 tabular-nums">{formatTaka(netGiven, lang)}</p></div>
      </div>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!form.personName.trim()) return;
        updateData((p) => ({ ...p, loans: [{ id: uid('ln'), date: todayISO(), ...form }, ...p.loans] }));
        setForm({ ...form, personName: '', note: '' });
      }} className="no-print bg-white border border-slate-200 rounded-xl p-4 grid sm:grid-cols-6 gap-3">
        <input required className={`${inputCls} sm:col-span-2`} placeholder="ব্যক্তি / প্রতিষ্ঠানের নাম" value={form.personName} onChange={(e) => setForm({ ...form, personName: e.target.value })} />
        <select className={inputCls} value={form.direction} onChange={(e) => setForm({ ...form, direction: e.target.value as 'taken' | 'given' })}><option value="taken">গৃহীত ঋণ</option><option value="given">প্রদত্ত অগ্রিম</option></select>
        <select className={inputCls} value={form.txnType} onChange={(e) => setForm({ ...form, txnType: e.target.value as 'receive' | 'repay' })}><option value="receive">গ্রহণ / প্রদান</option><option value="repay">পরিশোধ / আদায়</option></select>
        <input type="number" className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
        <button type="submit" className={btnPrimary}>এন্ট্রি</button>
      </form>
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
            <th className="py-3 px-4">তারিখ</th><th className="py-3 px-4">নাম ও বিবরণ</th><th className="py-3 px-4">ধরন</th><th className="py-3 px-4 text-right">পরিমাণ</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.loans.map((ln) => (
              <tr key={ln.id}>
                <td className="py-3 px-4 text-xs text-slate-500">{ln.date}</td>
                <td className="py-3 px-4"><p className="font-semibold">{ln.personName}</p><p className="text-xs text-slate-500">{ln.note}</p></td>
                <td className="py-3 px-4 text-xs">{ln.direction === 'taken' ? 'গৃহীত' : 'প্রদত্ত'} · {ln.txnType === 'receive' ? 'মূল' : 'পরিশোধ'}</td>
                <td className={`py-3 px-4 text-right font-bold tabular-nums ${ln.txnType === 'repay' ? 'text-emerald-700' : 'text-rose-700'}`}>{formatTaka(ln.amount, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 3. Provident Fund
export const ProvidentFundPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [form, setForm] = useState({ staffId: data.staff[0]?.id || '', staffContribution: 1500, madrasaContribution: 1500, note: 'মাসিক পিএফ জমা' });
  const totalPool = data.providentFund.reduce((s, p) => s + (p.type === 'contribution' ? p.staffContribution + p.madrasaContribution : -p.staffContribution), 0);

  return (
    <div className="space-y-5">
      <PrintHeader title="শিক্ষক ও কর্মচারী প্রভিডেন্ট ফান্ড রিপোর্ট" />
      <PageHeader title="প্রভিডেন্ট ফান্ড (শিক্ষক/কর্মচারী)" subtitle={`মোট সঞ্চিত প্রভিডেন্ট তহবিল: ${formatTaka(totalPool, lang)}`} showPrint />
      <form onSubmit={(e) => {
        e.preventDefault();
        updateData((p) => ({
          ...p,
          providentFund: [{ id: uid('pf'), month: currentMonthISO(), type: 'contribution', ...form }, ...p.providentFund],
        }));
      }} className="no-print bg-white border border-slate-200 rounded-xl p-4 grid sm:grid-cols-5 gap-3">
        <select className={inputCls} value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })}>{data.staff.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}</select>
        <input type="number" className={inputCls} placeholder="শিক্ষকের অংশ" value={form.staffContribution} onChange={(e) => setForm({ ...form, staffContribution: Number(e.target.value) })} />
        <input type="number" className={inputCls} placeholder="মাদ্রাসার অংশ" value={form.madrasaContribution} onChange={(e) => setForm({ ...form, madrasaContribution: Number(e.target.value) })} />
        <input className={inputCls} placeholder="মন্তব্য" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        <button type="submit" className={btnPrimary}>পিএফ জমা</button>
      </form>
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
            <th className="py-3 px-4">শিক্ষক / কর্মচারী</th><th className="py-3 px-4">মাস</th><th className="py-3 px-4 text-right">নিজ অংশ</th><th className="py-3 px-4 text-right">মাদ্রাসা অংশ</th><th className="py-3 px-4 text-right">মোট</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.providentFund.map((pf) => {
              const stf = data.staff.find((s) => s.id === pf.staffId);
              return (
                <tr key={pf.id}>
                  <td className="py-3 px-4 font-semibold">{stf?.nameBn || '-'}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{pf.month}</td>
                  <td className="py-3 px-4 text-right tabular-nums text-xs">{formatTaka(pf.staffContribution, lang)}</td>
                  <td className="py-3 px-4 text-right tabular-nums text-xs">{formatTaka(pf.madrasaContribution, lang)}</td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-900 tabular-nums">{formatTaka(pf.staffContribution + pf.madrasaContribution, lang)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 4. Coaching Batch Accounts
export const CoachingPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [form, setForm] = useState({ batchName: '', teacherId: data.staff[0]?.id || '', studentCount: 15, feePerStudent: 600, teacherSharePct: 50 });

  const totals = data.coachingBatches.reduce(
    (acc, b) => {
      const gross = b.studentCount * b.feePerStudent;
      const teacherPay = Math.round((gross * b.teacherSharePct) / 100);
      acc.gross += gross;
      acc.teacher += teacherPay;
      acc.profit += gross - teacherPay;
      return acc;
    },
    { gross: 0, teacher: 0, profit: 0 }
  );

  return (
    <div className="space-y-5">
      <PrintHeader title="কোচিং ও স্পেশাল ব্যাচ হিসাব" />
      <PageHeader title="কোচিং ব্যাচ হিসাব" subtitle="ব্যাচ ফি আদায়, শিক্ষকের শেয়ার (%) এবং মাদ্রাসার নিট মুনাফা" showPrint />
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">মোট ব্যাচ আদায়</p><p className="text-xl font-bold text-slate-900 tabular-nums">{formatTaka(totals.gross, lang)}</p></div>
        <div className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">শিক্ষকের সম্মানী</p><p className="text-xl font-bold text-amber-700 tabular-nums">{formatTaka(totals.teacher, lang)}</p></div>
        <div className="bg-[#064E3B] text-white rounded-xl p-4"><p className="text-xs text-emerald-200">মাদ্রাসার নিট লাভ</p><p className="text-xl font-bold tabular-nums">{formatTaka(totals.profit, lang)}</p></div>
      </div>

      <form onSubmit={(e) => {
        e.preventDefault();
        if (!form.batchName.trim()) return;
        updateData((p) => ({ ...p, coachingBatches: [{ id: uid('cb'), month: currentMonthISO(), ...form }, ...p.coachingBatches] }));
        setForm({ ...form, batchName: '' });
      }} className="no-print bg-white border border-slate-200 rounded-xl p-4 grid sm:grid-cols-6 gap-3">
        <input required className={`${inputCls} sm:col-span-2`} placeholder="ব্যাচের নাম" value={form.batchName} onChange={(e) => setForm({ ...form, batchName: e.target.value })} />
        <input type="number" className={inputCls} placeholder="ছাত্র সংখ্যা" value={form.studentCount} onChange={(e) => setForm({ ...form, studentCount: Number(e.target.value) })} />
        <input type="number" className={inputCls} placeholder="ফি/জন" value={form.feePerStudent} onChange={(e) => setForm({ ...form, feePerStudent: Number(e.target.value) })} />
        <input type="number" className={inputCls} placeholder="শিক্ষক %" value={form.teacherSharePct} onChange={(e) => setForm({ ...form, teacherSharePct: Number(e.target.value) })} />
        <button type="submit" className={btnPrimary}>+ ব্যাচ যোগ</button>
      </form>

      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
            <th className="py-3 px-4">ব্যাচ ও শিক্ষক</th><th className="py-3 px-4 text-right">ছাত্র × ফি</th><th className="py-3 px-4 text-right">মোট</th><th className="py-3 px-4 text-right">শিক্ষকের অংশ</th><th className="py-3 px-4 text-right">মাদ্রাসার লাভ</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.coachingBatches.map((b) => {
              const stf = data.staff.find((s) => s.id === b.teacherId);
              const gross = b.studentCount * b.feePerStudent;
              const tShare = Math.round((gross * b.teacherSharePct) / 100);
              return (
                <tr key={b.id}>
                  <td className="py-3 px-4"><p className="font-semibold">{b.batchName}</p><p className="text-xs text-slate-500">{stf?.nameBn || '-'}</p></td>
                  <td className="py-3 px-4 text-right text-xs tabular-nums">{formatNum(b.studentCount, lang)} × {formatTaka(b.feePerStudent, lang)}</td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">{formatTaka(gross, lang)}</td>
                  <td className="py-3 px-4 text-right text-amber-700 tabular-nums text-xs">{formatTaka(tShare, lang)} ({formatNum(b.teacherSharePct, lang)}%)</td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-900 tabular-nums">{formatTaka(gross - tShare, lang)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
