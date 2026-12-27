import React, { useState } from 'react';
import { Plus, RotateCcw, QrCode, Printer, AlertTriangle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { formatNum, todayISO, uid, printPage } from '../utils/format';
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

export const LibraryPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [tab, setTab] = useState<'books' | 'issues' | 'barcodes' | 'damages'>('books');
  const [bookModal, setBookModal] = useState(false);
  const [issueModal, setIssueModal] = useState(false);
  const [damageModal, setDamageModal] = useState(false);

  // Quick POS Barcode Issue
  const [posCode, setPosCode] = useState('');
  const [posBorrower, setPosBorrower] = useState(data.students[0]?.nameBn || '');
  const [posMessage, setPosMessage] = useState<string | null>(null);

  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    category: 'হাদিস',
    shelf: 'A-1',
    totalCopies: 5,
  });

  const [issueForm, setIssueForm] = useState({
    bookId: data.libraryBooks[0]?.id || '',
    borrowerName: data.students[0]?.nameBn || '',
    dueDate: '2027-01-10',
  });

  const [damageForm, setDamageForm] = useState({
    bookId: data.libraryBooks[0]?.id || '',
    issueType: 'damaged' as 'lost' | 'damaged',
    quantity: 1,
    note: '',
  });

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookForm.title.trim()) return;
    updateData((prev) => ({
      ...prev,
      libraryBooks: [
        {
          id: uid('bk'),
          code: `LIB-${101 + prev.libraryBooks.length}`,
          title: bookForm.title.trim(),
          author: bookForm.author.trim(),
          category: bookForm.category,
          shelf: bookForm.shelf,
          totalCopies: Number(bookForm.totalCopies) || 1,
          availableCopies: Number(bookForm.totalCopies) || 1,
        },
        ...prev.libraryBooks,
      ],
    }));
    setBookForm({ title: '', author: '', category: 'হাদিস', shelf: 'A-1', totalCopies: 5 });
    setBookModal(false);
  };

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueForm.bookId || !issueForm.borrowerName.trim()) return;
    updateData((prev) => ({
      ...prev,
      bookIssues: [
        {
          id: uid('bi'),
          bookId: issueForm.bookId,
          borrowerName: issueForm.borrowerName,
          borrowerType: 'student',
          borrowerId: 'custom',
          issueDate: todayISO(),
          dueDate: issueForm.dueDate,
          status: 'issued',
        },
        ...prev.bookIssues,
      ],
      libraryBooks: prev.libraryBooks.map((b) =>
        b.id === issueForm.bookId
          ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) }
          : b
      ),
    }));
    setIssueModal(false);
  };

  const handlePosIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const code = posCode.trim().toLowerCase();
    if (!code) return;
    const book = data.libraryBooks.find(
      (b) => b.code.toLowerCase() === code || b.title.toLowerCase().includes(code)
    );
    if (!book) {
      setPosMessage(`কোড "${posCode}" দিয়ে কোনো কিতাব পাওয়া যায়নি। উদাহরণ: LIB-101`);
      return;
    }
    if (book.availableCopies <= 0) {
      setPosMessage(`"${book.title}" এর কোনো কপি এখন মজুদ নেই।`);
      return;
    }
    const borrower = posBorrower.trim() || data.students[0]?.nameBn || 'শিক্ষার্থী';
    updateData((prev) => ({
      ...prev,
      bookIssues: [
        {
          id: uid('bi'),
          bookId: book.id,
          borrowerName: borrower,
          borrowerType: 'student',
          borrowerId: 'pos',
          issueDate: todayISO(),
          dueDate: '2027-01-10',
          status: 'issued',
        },
        ...prev.bookIssues,
      ],
      libraryBooks: prev.libraryBooks.map((b) =>
        b.id === book.id ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
      ),
    }));
    setPosMessage(`দ্রুত ইস্যু সফল: "${book.title}" (${book.code}) → ${borrower}`);
    setPosCode('');
  };

  const handleDamageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(1, Number(damageForm.quantity) || 1);
    updateData((prev) => ({
      ...prev,
      bookDamages: [
        {
          id: uid('bd'),
          bookId: damageForm.bookId,
          date: todayISO(),
          issueType: damageForm.issueType,
          quantity: qty,
          note: damageForm.note.trim() || (damageForm.issueType === 'lost' ? 'হারানো কপি' : 'ক্ষতিগ্রস্ত কপি'),
        },
        ...(prev.bookDamages || []),
      ],
      libraryBooks: prev.libraryBooks.map((b) =>
        b.id === damageForm.bookId
          ? {
              ...b,
              totalCopies: Math.max(0, b.totalCopies - qty),
              availableCopies: Math.max(0, b.availableCopies - qty),
            }
          : b
      ),
    }));
    setDamageForm((f) => ({ ...f, quantity: 1, note: '' }));
    setDamageModal(false);
  };

  const returnBook = (issueId: string, bookId: string) => {
    updateData((prev) => ({
      ...prev,
      bookIssues: prev.bookIssues.map((i) =>
        i.id === issueId ? { ...i, status: 'returned', returnDate: todayISO() } : i
      ),
      libraryBooks: prev.libraryBooks.map((b) =>
        b.id === bookId ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) } : b
      ),
    }));
  };

  return (
    <div>
      <PrintHeader title="মাদ্রাসা লাইব্রেরি কিতাব, লেবেল ও ইস্যু তালিকা" />
      <PageHeader
        title="লাইব্রেরি ও কিতাবখানা"
        subtitle="কিতাব ক্যাটালগ, POS কুইক ইস্যু, বারকোড/QR লেবেল ও হারানো/নষ্ট লগ"
        showPrint
        actions={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setDamageModal(true)} className={btnSecondary}>
              <AlertTriangle className="w-4 h-4 text-amber-700" /> হারানো/নষ্ট এন্ট্রি
            </button>
            <button type="button" onClick={() => setIssueModal(true)} className={btnSecondary}>
              কিতাব ইস্যু
            </button>
            <button type="button" onClick={() => setBookModal(true)} className={btnPrimary}>
              <Plus className="w-4 h-4" /> নতুন কিতাব
            </button>
          </div>
        }
      />

      {/* Quick POS Issue Bar */}
      <form
        onSubmit={handlePosIssue}
        className="no-print bg-white border border-slate-200 rounded-xl p-4 mb-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
      >
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 shrink-0">
          <QrCode className="w-4 h-4 text-emerald-700" /> POS কুইক ইস্যু:
        </div>
        <input
          className={`${inputCls} flex-1`}
          placeholder="কিতাবের কোড/বারকোড স্ক্যান বা লিখুন (যেমন: LIB-101)"
          value={posCode}
          onChange={(e) => setPosCode(e.target.value)}
        />
        <input
          className={`${inputCls} sm:w-56`}
          placeholder="গ্রহীতার নাম"
          value={posBorrower}
          onChange={(e) => setPosBorrower(e.target.value)}
        />
        <button type="submit" className={btnPrimary}>
          তাৎক্ষণিক ইস্যু
        </button>
      </form>
      {posMessage && (
        <div className="no-print mb-4 px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900">
          {posMessage}
        </div>
      )}

      <div className="no-print flex flex-wrap gap-1 bg-white border border-slate-200 rounded-xl p-1 mb-4 w-fit">
        {[
          { k: 'books', label: 'কিতাব তালিকা' },
          { k: 'issues', label: 'ইস্যু ও ফেরত লগ' },
          { k: 'barcodes', label: 'বারকোড / QR লেবেল' },
          { k: 'damages', label: `হারানো / নষ্ট (${formatNum((data.bookDamages || []).length, lang)})` },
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

      {tab === 'books' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">কোড</th>
                  <th className="py-3 px-4">কিতাবের নাম</th>
                  <th className="py-3 px-4">লেখক</th>
                  <th className="py-3 px-4">বিভাগ ও শেলফ</th>
                  <th className="py-3 px-4 text-right">মোট / মজুদ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.libraryBooks.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">{b.code}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{b.title}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{b.author}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{b.category} · শেলফ {b.shelf}</td>
                    <td className="py-3 px-4 text-right text-xs font-bold tabular-nums text-emerald-800">
                      {formatNum(b.availableCopies, lang)} / {formatNum(b.totalCopies, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'issues' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">কিতাব</th>
                  <th className="py-3 px-4">গ্রহীতা</th>
                  <th className="py-3 px-4">ইস্যু / শেষ তারিখ</th>
                  <th className="py-3 px-4">অবস্থা</th>
                  <th className="py-3 px-4 text-right no-print">ফেরত</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.bookIssues.map((bi) => {
                  const bk = data.libraryBooks.find((b) => b.id === bi.bookId);
                  return (
                    <tr key={bi.id}>
                      <td className="py-3 px-4 font-semibold text-slate-900">{bk?.title || '-'}</td>
                      <td className="py-3 px-4 text-xs text-slate-700">{bi.borrowerName}</td>
                      <td className="py-3 px-4 text-xs tabular-nums text-slate-500">{bi.issueDate} → {bi.dueDate}</td>
                      <td className="py-3 px-4">
                        <StatusLabel tone={bi.status === 'returned' ? 'green' : 'amber'}>
                          {bi.status === 'returned' ? 'ফেরত হয়েছে' : 'ইস্যুকৃত'}
                        </StatusLabel>
                      </td>
                      <td className="py-3 px-4 text-right no-print">
                        {bi.status === 'issued' && (
                          <button
                            type="button"
                            onClick={() => returnBook(bi.id, bi.bookId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-800 rounded-lg hover:bg-emerald-100 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> ফেরত নিন
                          </button>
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

      {tab === 'barcodes' && (
        <div className="space-y-4">
          <div className="no-print flex justify-end">
            <button type="button" onClick={printPage} className={btnPrimary}>
              <Printer className="w-4 h-4" /> সকল লেবেল প্রিন্ট করুন
            </button>
          </div>
          <div className="print-surface grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {data.libraryBooks.map((b) => (
              <div
                key={b.id}
                className="bg-white border border-dashed border-slate-300 rounded-xl p-4 flex flex-col items-center text-center"
              >
                <p className="text-[10px] font-semibold text-emerald-900 mb-2 truncate w-full">
                  {data.settings.nameBn}
                </p>
                <QRCodeSVG value={`${b.code}|${b.title}|${b.shelf}`} size={76} />
                <p className="font-mono text-xs font-bold text-slate-900 mt-2">{b.code}</p>
                <p className="text-xs font-semibold text-slate-800 truncate w-full">{b.title}</p>
                <p className="text-[11px] text-slate-500">শেলফ: {b.shelf} · {b.category}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'damages' && (
        <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4">কিতাব</th>
                  <th className="py-3 px-4">ধরন</th>
                  <th className="py-3 px-4 text-right">সংখ্যা</th>
                  <th className="py-3 px-4">বিবরণ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data.bookDamages || []).map((dm) => {
                  const bk = data.libraryBooks.find((b) => b.id === dm.bookId);
                  return (
                    <tr key={dm.id}>
                      <td className="py-3 px-4 text-xs tabular-nums text-slate-500">{dm.date}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{bk?.title || '-'}</td>
                      <td className="py-3 px-4">
                        <StatusLabel tone={dm.issueType === 'lost' ? 'red' : 'amber'}>
                          {dm.issueType === 'lost' ? 'হারানো' : 'ক্ষতিগ্রস্ত'}
                        </StatusLabel>
                      </td>
                      <td className="py-3 px-4 text-right font-bold tabular-nums">{formatNum(dm.quantity, lang)}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{dm.note}</td>
                    </tr>
                  );
                })}
                {(data.bookDamages || []).length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-xs text-slate-400">
                      কোনো হারানো বা নষ্ট কিতাবের রেকর্ড নেই
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={bookModal} onClose={() => setBookModal(false)} title="নতুন কিতাব যুক্ত করুন">
        <form onSubmit={handleAddBook} className="space-y-4">
          <div><label className={labelCls}>কিতাবের নাম *</label><input required className={inputCls} value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelCls}>লেখক</label><input className={inputCls} value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} /></div>
            <div><label className={labelCls}>বিভাগ</label><input className={inputCls} value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} /></div>
            <div><label className={labelCls}>শেলফ</label><input className={inputCls} value={bookForm.shelf} onChange={(e) => setBookForm({ ...bookForm, shelf: e.target.value })} /></div>
            <div><label className={labelCls}>মোট কপি</label><input type="number" className={inputCls} value={bookForm.totalCopies} onChange={(e) => setBookForm({ ...bookForm, totalCopies: Number(e.target.value) })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setBookModal(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ</button>
          </div>
        </form>
      </Modal>

      <Modal open={issueModal} onClose={() => setIssueModal(false)} title="কিতাব ইস্যু করুন">
        <form onSubmit={handleIssue} className="space-y-4">
          <div>
            <label className={labelCls}>কিতাব</label>
            <select className={inputCls} value={issueForm.bookId} onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}>
              {data.libraryBooks.map((b) => <option key={b.id} value={b.id}>{b.title} (মজুদ: {b.availableCopies})</option>)}
            </select>
          </div>
          <div><label className={labelCls}>গ্রহীতার নাম *</label><input required className={inputCls} value={issueForm.borrowerName} onChange={(e) => setIssueForm({ ...issueForm, borrowerName: e.target.value })} /></div>
          <div><label className={labelCls}>ফেরত দেওয়ার তারিখ</label><input type="date" className={inputCls} value={issueForm.dueDate} onChange={(e) => setIssueForm({ ...issueForm, dueDate: e.target.value })} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIssueModal(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>ইস্যু নিশ্চিত</button>
          </div>
        </form>
      </Modal>

      <Modal open={damageModal} onClose={() => setDamageModal(false)} title="হারানো বা ক্ষতিগ্রস্ত কিতাব এন্ট্রি">
        <form onSubmit={handleDamageSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>কিতাব নির্বাচন</label>
            <select className={inputCls} value={damageForm.bookId} onChange={(e) => setDamageForm({ ...damageForm, bookId: e.target.value })}>
              {data.libraryBooks.map((b) => <option key={b.id} value={b.id}>{b.title} (মোট: {b.totalCopies})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>ধরন</label>
              <select className={inputCls} value={damageForm.issueType} onChange={(e) => setDamageForm({ ...damageForm, issueType: e.target.value as 'lost' | 'damaged' })}>
                <option value="damaged">ক্ষতিগ্রস্ত</option>
                <option value="lost">হারানো</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>কপি সংখ্যা</label>
              <input type="number" min={1} className={inputCls} value={damageForm.quantity} onChange={(e) => setDamageForm({ ...damageForm, quantity: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className={labelCls}>মন্তব্য / কারণ</label>
            <input className={inputCls} placeholder="যেমন: পাতা ছিঁড়ে গেছে" value={damageForm.note} onChange={(e) => setDamageForm({ ...damageForm, note: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDamageModal(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
