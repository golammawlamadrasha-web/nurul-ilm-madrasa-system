import React, { useState } from 'react';
import { Plus, Send, Trash2 } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { countSmsSegments, formatNum, formatTaka, todayISO, uid } from '../utils/format';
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

// 1. Transport
const isSafeHttpUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const TransportPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'routes' | 'expenses'>('routes');
  const [form, setForm] = useState({
    routeName: '',
    vehicleNo: '',
    driverName: '',
    driverPhone: '',
    monthlyFare: 700,
    stops: '',
    liveTrackingUrl: '',
  });
  const [expForm, setExpForm] = useState({
    routeId: data.transportRoutes[0]?.id || '',
    date: todayISO(),
    category: 'fuel' as 'fuel' | 'repair' | 'toll' | 'salary',
    description: '',
    amount: 1200,
  });

  const expCategoryLabel = {
    fuel: 'জ্বালানি (তেল/গ্যাস)',
    repair: 'মেরামত ও সার্ভিসিং',
    toll: 'টোল / পার্কিং',
    salary: 'চালক/হেল্পার ভাতা',
  };

  const totalTransportExpense = (data.transportExpenses || []).reduce((s, e) => s + e.amount, 0);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expForm.routeId || !expForm.description.trim() || expForm.amount <= 0) return;
    const route = data.transportRoutes.find((r) => r.id === expForm.routeId);
    updateData((p) => ({
      ...p,
      transportExpenses: [
        { id: uid('te'), ...expForm, amount: Number(expForm.amount) },
        ...(p.transportExpenses || []),
      ],
      ledger: [
        {
          id: uid('lg'),
          voucherNo: `VCH-TR-${p.ledger.length + 1}`,
          date: expForm.date,
          type: 'expense',
          fund: 'general',
          category: 'পরিবহন খরচ',
          description: `${expCategoryLabel[expForm.category]} — ${route?.routeName || ''}: ${expForm.description.trim()}`,
          amount: Number(expForm.amount),
          paymentMethod: 'cash',
        },
        ...p.ledger,
      ],
    }));
    setExpForm((f) => ({ ...f, description: '', amount: 1200 }));
  };

  return (
    <div>
      <PrintHeader title="পরিবহন রুট, ভাড়া ও ব্যয় তালিকা" />
      <PageHeader
        title="পরিবহন ব্যবস্থাপনা"
        subtitle="গাড়ির রুট, স্টপেজ, লাইভ ট্র্যাকিং লিংক, জ্বালানি ও মেরামত খরচ"
        showPrint
        actions={
          <button type="button" onClick={() => setOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" /> নতুন রুট
          </button>
        }
      />

      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setTab('routes')}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${
              tab === 'routes' ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            রুট ও ভাড়া ({formatNum(data.transportRoutes.length, lang)})
          </button>
          <button
            type="button"
            onClick={() => setTab('expenses')}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${
              tab === 'expenses' ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            জ্বালানি ও মেরামত খরচ ({formatTaka(totalTransportExpense, lang)})
          </button>
        </div>
      </div>

      {tab === 'routes' && (
        <div className="grid md:grid-cols-2 gap-4">
          {data.transportRoutes.map((tr) => {
            const safeUrl = isSafeHttpUrl(tr.liveTrackingUrl);
            const routeExp = (data.transportExpenses || [])
              .filter((e) => e.routeId === tr.id)
              .reduce((s, e) => s + e.amount, 0);
            return (
              <div key={tr.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-base font-bold text-slate-900">{tr.routeName}</h3>
                    <span className="text-sm font-bold text-emerald-800 tabular-nums">
                      {formatTaka(tr.monthlyFare, lang)}/মাস
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    গাড়ি: {tr.vehicleNo} · চালক: {tr.driverName} ({tr.driverPhone})
                  </p>
                  <p className="text-xs text-slate-500 mt-2">স্টপেজ: {tr.stops}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-700">
                      শিক্ষার্থী: {formatNum(tr.studentCount, lang)} জন
                    </span>
                    <span className="text-rose-700 font-semibold tabular-nums">
                      খরচ: {formatTaka(routeExp, lang)}
                    </span>
                  </div>
                  {safeUrl ? (
                    <a
                      href={tr.liveTrackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="no-print text-emerald-800 font-semibold hover:underline"
                    >
                      লাইভ ট্র্যাকিং লিংক ↗
                    </a>
                  ) : (
                    <span className="text-slate-400">ট্র্যাকিং লিংক যুক্ত নয়</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'expenses' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddExpense}
            className="no-print bg-white border border-slate-200 rounded-xl p-4 grid sm:grid-cols-6 gap-3"
          >
            <select
              className={inputCls}
              value={expForm.routeId}
              onChange={(e) => setExpForm({ ...expForm, routeId: e.target.value })}
            >
              {data.transportRoutes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.routeName}
                </option>
              ))}
            </select>
            <input
              type="date"
              className={inputCls}
              value={expForm.date}
              onChange={(e) => setExpForm({ ...expForm, date: e.target.value })}
            />
            <select
              className={inputCls}
              value={expForm.category}
              onChange={(e) =>
                setExpForm({ ...expForm, category: e.target.value as typeof expForm.category })
              }
            >
              <option value="fuel">জ্বালানি</option>
              <option value="repair">মেরামত</option>
              <option value="toll">টোল</option>
              <option value="salary">ভাতা</option>
            </select>
            <input
              required
              className={inputCls}
              placeholder="বিবরণ (যেমন: ২০ লিটার ডিজেল)"
              value={expForm.description}
              onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
            />
            <input
              required
              type="number"
              min={1}
              className={inputCls}
              placeholder="টাকা"
              value={expForm.amount}
              onChange={(e) => setExpForm({ ...expForm, amount: Number(e.target.value) })}
            />
            <button type="submit" className={btnPrimary}>
              + খরচ যুক্ত
            </button>
          </form>

          <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
                    <th className="py-3 px-4">তারিখ</th>
                    <th className="py-3 px-4">রুট / গাড়ি</th>
                    <th className="py-3 px-4">খাত</th>
                    <th className="py-3 px-4">বিবরণ</th>
                    <th className="py-3 px-4 text-right">টাকা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data.transportExpenses || []).map((ex) => {
                    const rt = data.transportRoutes.find((r) => r.id === ex.routeId);
                    return (
                      <tr key={ex.id}>
                        <td className="py-3 px-4 text-xs tabular-nums text-slate-500">{ex.date}</td>
                        <td className="py-3 px-4 text-xs font-semibold text-slate-800">
                          {rt?.routeName || '-'} <span className="text-slate-400">({rt?.vehicleNo})</span>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">{expCategoryLabel[ex.category]}</td>
                        <td className="py-3 px-4 text-xs text-slate-700">{ex.description}</td>
                        <td className="py-3 px-4 text-right font-bold text-rose-700 tabular-nums">
                          {formatTaka(ex.amount, lang)}
                        </td>
                      </tr>
                    );
                  })}
                  {(data.transportExpenses || []).length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-xs text-slate-400">
                        কোনো পরিবহন খরচ রেকর্ড নেই
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="নতুন পরিবহন রুট">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateData((p) => ({
              ...p,
              transportRoutes: [
                ...p.transportRoutes,
                {
                  id: uid('tr'),
                  ...form,
                  liveTrackingUrl: isSafeHttpUrl(form.liveTrackingUrl)
                    ? form.liveTrackingUrl.trim()
                    : undefined,
                  studentCount: 0,
                },
              ],
            }));
            setForm({
              routeName: '',
              vehicleNo: '',
              driverName: '',
              driverPhone: '',
              monthlyFare: 700,
              stops: '',
              liveTrackingUrl: '',
            });
            setOpen(false);
          }}
          className="space-y-3"
        >
          <div>
            <label className={labelCls}>রুটের নাম *</label>
            <input required className={inputCls} value={form.routeName} onChange={(e) => setForm({ ...form, routeName: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>গাড়ির নম্বর</label>
              <input className={inputCls} value={form.vehicleNo} onChange={(e) => setForm({ ...form, vehicleNo: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>মাসিক ভাড়া (৳)</label>
              <input type="number" className={inputCls} value={form.monthlyFare} onChange={(e) => setForm({ ...form, monthlyFare: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>চালকের নাম</label>
              <input className={inputCls} value={form.driverName} onChange={(e) => setForm({ ...form, driverName: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>চালকের ফোন</label>
              <input className={inputCls} value={form.driverPhone} onChange={(e) => setForm({ ...form, driverPhone: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={labelCls}>স্টপেজসমূহ</label>
            <input className={inputCls} value={form.stops} onChange={(e) => setForm({ ...form, stops: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>লাইভ জিপিএস ট্র্যাকিং লিংক (ঐচ্ছিক, https://)</label>
            <input
              type="url"
              placeholder="https://maps.google.com/..."
              className={inputCls}
              value={form.liveTrackingUrl}
              onChange={(e) => setForm({ ...form, liveTrackingUrl: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

// 2. Health Records
export const HealthPage: React.FC = () => {
  const { data, updateData } = useMadrasaStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ studentId: data.students[0]?.id || '', complaint: '', treatment: '', doctorName: 'ডা. কামরুল হাসান' });
  return (
    <div>
      <PrintHeader title="শিক্ষার্থী স্বাস্থ্য রেকর্ড" />
      <PageHeader title="স্বাস্থ্য ও চিকিৎসা রেকর্ড" subtitle="অসুস্থতা, প্রাথমিক চিকিৎসা ও ফলো-আপ লগ" showPrint actions={
        <button type="button" onClick={() => setOpen(true)} className={btnPrimary}><Plus className="w-4 h-4" /> নতুন রেকর্ড</button>
      } />
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
            <th className="py-3 px-4">তারিখ</th><th className="py-3 px-4">শিক্ষার্থী</th><th className="py-3 px-4">সমস্যা</th><th className="py-3 px-4">চিকিৎসা</th><th className="py-3 px-4">অবস্থা</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.healthRecords.map((hr) => {
              const stu = data.students.find((s) => s.id === hr.studentId);
              return (
                <tr key={hr.id}>
                  <td className="py-3 px-4 text-xs tabular-nums text-slate-500">{hr.date}</td>
                  <td className="py-3 px-4 font-semibold">{stu?.nameBn || '-'}</td>
                  <td className="py-3 px-4 text-xs">{hr.complaint}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{hr.treatment} ({hr.doctorName})</td>
                  <td className="py-3 px-4">
                    <button type="button" onClick={() => updateData((p) => ({ ...p, healthRecords: p.healthRecords.map((x) => x.id === hr.id ? { ...x, status: x.status === 'recovered' ? 'under_care' : 'recovered' } : x) }))} className="cursor-pointer">
                      <StatusLabel tone={hr.status === 'recovered' ? 'green' : 'amber'}>{hr.status === 'recovered' ? 'সুস্থ' : 'চিকিৎসাধীন'}</StatusLabel>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="নতুন স্বাস্থ্য এন্ট্রি">
        <form onSubmit={(e) => {
          e.preventDefault();
          updateData((p) => ({ ...p, healthRecords: [{ id: uid('hr'), date: todayISO(), ...form, status: 'under_care' }, ...p.healthRecords] }));
          setOpen(false);
        }} className="space-y-3">
          <div><label className={labelCls}>শিক্ষার্থী</label><select className={inputCls} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>{data.students.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}</select></div>
          <div><label className={labelCls}>অসুস্থতার বিবরণ *</label><input required className={inputCls} value={form.complaint} onChange={(e) => setForm({ ...form, complaint: e.target.value })} /></div>
          <div><label className={labelCls}>চিকিৎসা / পরামর্শ</label><input className={inputCls} value={form.treatment} onChange={(e) => setForm({ ...form, treatment: e.target.value })} /></div>
          <div><label className={labelCls}>চিকিৎসক</label><input className={inputCls} value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })} /></div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setOpen(false)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>সংরক্ষণ</button></div>
        </form>
      </Modal>
    </div>
  );
};

// 3. Notices & SMS/WhatsApp Log
export const NoticesPage: React.FC = () => {
  const { data, updateData } = useMadrasaStore();
  const [noticeForm, setNoticeForm] = useState({ title: '', body: '', audience: 'all' as 'all' | 'teachers' | 'parents' | 'students' });
  const [smsForm, setSmsForm] = useState({ recipient: 'সকল অভিভাবক', phone: '01712-345601', channel: 'sms' as 'sms' | 'whatsapp', message: '' });
  const seg = countSmsSegments(smsForm.message);

  return (
    <div className="space-y-6">
      <PageHeader title="নোটিশ বোর্ড ও SMS / WhatsApp লগ" subtitle="বাংলা SMS অক্ষর ও পার্ট ক্যালকুলেটরসহ বার্তা লগ" />
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-slate-900">নতুন নোটিশ প্রকাশ করুন</h3>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!noticeForm.title.trim()) return;
            updateData((p) => ({ ...p, notices: [{ id: uid('nt'), date: todayISO(), ...noticeForm, pinned: false }, ...p.notices] }));
            setNoticeForm({ title: '', body: '', audience: 'all' });
          }} className="space-y-3">
            <input required className={inputCls} placeholder="নোটিশের শিরোনাম" value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} />
            <textarea required rows={3} className={inputCls} placeholder="বিস্তারিত বিবরণ..." value={noticeForm.body} onChange={(e) => setNoticeForm({ ...noticeForm, body: e.target.value })} />
            <div className="flex justify-between items-center gap-2">
              <select className={`${inputCls} w-auto`} value={noticeForm.audience} onChange={(e) => setNoticeForm({ ...noticeForm, audience: e.target.value as typeof noticeForm.audience })}>
                <option value="all">সবার জন্য</option><option value="parents">অভিভাবক</option><option value="teachers">শিক্ষক</option><option value="students">শিক্ষার্থী</option>
              </select>
              <button type="submit" className={btnPrimary}>প্রকাশ করুন</button>
            </div>
          </form>
          <div className="divide-y divide-slate-100 pt-2">
            {data.notices.map((n) => (
              <div key={n.id} className="py-3 flex justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-400">{n.date} · {n.audience}</p>
                  <p className="text-sm font-bold text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
                </div>
                <button type="button" onClick={() => updateData((p) => ({ ...p, notices: p.notices.filter((x) => x.id !== n.id) }))} className="p-1 text-slate-400 hover:text-rose-700 cursor-pointer h-fit">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-slate-900">SMS / WhatsApp পাঠান ও লগ</h3>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!smsForm.message.trim()) return;
            updateData((p) => ({ ...p, smsLogs: [{ id: uid('sms'), date: todayISO(), ...smsForm, status: 'sent' }, ...p.smsLogs] }));
            setSmsForm({ ...smsForm, message: '' });
          }} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input className={inputCls} placeholder="প্রাপক" value={smsForm.recipient} onChange={(e) => setSmsForm({ ...smsForm, recipient: e.target.value })} />
              <input className={inputCls} placeholder="মোবাইল" value={smsForm.phone} onChange={(e) => setSmsForm({ ...smsForm, phone: e.target.value })} />
            </div>
            <textarea required rows={3} className={inputCls} placeholder="বাংলা বা ইংরেজি বার্তা লিখুন..." value={smsForm.message} onChange={(e) => setSmsForm({ ...smsForm, message: e.target.value })} />
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>অক্ষর: {seg.chars} ({seg.isUnicode ? 'বাংলা/Unicode' : 'GSM'}) · পার্ট: {seg.segments}</span>
              <div className="flex gap-2 items-center">
                <select className={`${inputCls} w-auto py-1`} value={smsForm.channel} onChange={(e) => setSmsForm({ ...smsForm, channel: e.target.value as 'sms' | 'whatsapp' })}>
                  <option value="sms">SMS</option><option value="whatsapp">WhatsApp</option>
                </select>
                <button type="submit" className={btnPrimary}><Send className="w-3.5 h-3.5" /> লগ সংরক্ষণ</button>
              </div>
            </div>
          </form>
          <div className="divide-y divide-slate-100 pt-2">
            {data.smsLogs.map((s) => (
              <div key={s.id} className="py-2.5 text-xs">
                <p className="font-semibold text-slate-800">{s.recipient} ({s.phone}) · {s.channel.toUpperCase()} · {s.date}</p>
                <p className="text-slate-600 mt-0.5">{s.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// 4. Events Calendar
export const EventsPage: React.FC = () => {
  const { data, updateData } = useMadrasaStore();
  const [form, setForm] = useState({ title: '', date: todayISO(), type: 'religious' as 'academic' | 'religious' | 'exam' | 'holiday', location: '', description: '' });
  return (
    <div>
      <PageHeader title="ইভেন্ট ক্যালেন্ডার ও মাহফিল সূচি" subtitle="বার্ষিক ওয়াজ মাহফিল, পরীক্ষা, ছুটি ও একাডেমিক কার্যক্রম" />
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!form.title.trim()) return;
        updateData((p) => ({ ...p, events: [{ id: uid('ev'), ...form }, ...p.events] }));
        setForm({ title: '', date: todayISO(), type: 'religious', location: '', description: '' });
      }} className="bg-white border border-slate-200 rounded-xl p-4 mb-5 grid sm:grid-cols-5 gap-3">
        <input required className={`${inputCls} sm:col-span-2`} placeholder="অনুষ্ঠানের নাম" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <input className={inputCls} placeholder="স্থান" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        <button type="submit" className={btnPrimary}>+ যোগ করুন</button>
      </form>
      <div className="grid md:grid-cols-2 gap-4">
        {data.events.map((ev) => (
          <div key={ev.id} className="bg-white border border-slate-200 rounded-xl p-5 flex justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-emerald-800">{ev.date} · {ev.location}</p>
              <h3 className="text-base font-bold text-slate-900 mt-1">{ev.title}</h3>
              <p className="text-xs text-slate-600 mt-1">{ev.description}</p>
            </div>
            <button type="button" onClick={() => updateData((p) => ({ ...p, events: p.events.filter((x) => x.id !== ev.id) }))} className="p-1 text-slate-400 hover:text-rose-700 h-fit cursor-pointer"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

// 5. Daily Lessons Evaluation
export const LessonsPage: React.FC = () => {
  const { data, updateData } = useMadrasaStore();
  const [form, setForm] = useState({ classId: data.classes[0]?.id || '', subject: '', topic: '', homework: '', rating: 5 });
  return (
    <div>
      <PageHeader title="দৈনিক পাঠ মূল্যায়ন ডায়েরি" subtitle="শ্রেণি পাঠ, বাড়ির কাজ ও শিক্ষকের মূল্যায়ন" />
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!form.topic.trim()) return;
        updateData((p) => ({ ...p, lessons: [{ id: uid('ls'), date: todayISO(), teacherId: p.staff[0]?.id || '', ...form }, ...p.lessons] }));
        setForm({ ...form, subject: '', topic: '', homework: '' });
      }} className="bg-white border border-slate-200 rounded-xl p-4 mb-5 grid sm:grid-cols-5 gap-3">
        <select className={inputCls} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}>{data.classes.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}</select>
        <input required className={inputCls} placeholder="বিষয় / কিতাব" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <input required className={inputCls} placeholder="আজকের পাঠ" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
        <input className={inputCls} placeholder="বাড়ির কাজ" value={form.homework} onChange={(e) => setForm({ ...form, homework: e.target.value })} />
        <button type="submit" className={btnPrimary}>সংরক্ষণ</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
            <th className="py-3 px-4">তারিখ</th><th className="py-3 px-4">জামাত</th><th className="py-3 px-4">বিষয়</th><th className="py-3 px-4">পাঠ ও বাড়ির কাজ</th><th className="py-3 px-4 text-center">মূল্যায়ন</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.lessons.map((l) => {
              const cls = data.classes.find((c) => c.id === l.classId);
              return (
                <tr key={l.id}>
                  <td className="py-3 px-4 text-xs text-slate-500">{l.date}</td>
                  <td className="py-3 px-4 text-xs font-medium">{cls?.nameBn}</td>
                  <td className="py-3 px-4 font-semibold">{l.subject}</td>
                  <td className="py-3 px-4 text-xs"><p>{l.topic}</p><p className="text-slate-400">কাজ: {l.homework}</p></td>
                  <td className="py-3 px-4 text-center font-bold text-amber-700">{l.rating}/5</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 6. Question Bank
export const QuestionsPage: React.FC = () => {
  const { data, updateData } = useMadrasaStore();
  const [form, setForm] = useState({ classId: data.classes[0]?.id || '', subject: '', type: 'written' as 'mcq' | 'written' | 'arabic' | 'oral', question: '', marks: 10 });
  return (
    <div>
      <PrintHeader title="পরীক্ষার প্রশ্নপত্র ও প্রশ্ন ব্যাংক" />
      <PageHeader title="প্রশ্ন ব্যাংক ও প্রশ্নপত্র" subtitle="লিখিত, MCQ, আরবি ও মৌখিক প্রশ্নের সংগ্রহ এবং প্রিন্ট" showPrint />
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!form.question.trim()) return;
        const cls = data.classes.find((c) => c.id === form.classId);
        updateData((p) => ({ ...p, questions: [{ id: uid('q'), departmentId: cls?.departmentId || 'kitab', ...form }, ...p.questions] }));
        setForm({ ...form, question: '' });
      }} className="no-print bg-white border border-slate-200 rounded-xl p-4 mb-5 grid sm:grid-cols-6 gap-3">
        <select className={inputCls} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}>{data.classes.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}</select>
        <input required className={inputCls} placeholder="বিষয়" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as typeof form.type })}>
          <option value="written">লিখিত</option><option value="mcq">MCQ</option><option value="arabic">আরবি</option><option value="oral">মৌখিক</option>
        </select>
        <input required className={`${inputCls} sm:col-span-2`} placeholder="প্রশ্নটি লিখুন..." value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
        <button type="submit" className={btnPrimary}>+ যোগ করুন</button>
      </form>
      <div className="print-surface bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {data.questions.map((q, idx) => (
          <div key={q.id} className="p-4 flex justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">{q.subject} · {q.type.toUpperCase()} · পূর্ণমান: {q.marks}</p>
              <p className={`text-sm font-semibold text-slate-900 mt-1 ${q.type === 'arabic' ? 'font-arabic text-lg text-right' : ''}`}>
                {idx + 1}. {q.question}
              </p>
              {q.options && <p className="text-xs text-slate-600 mt-1">বিকল্প: {q.options.join(' · ')} (উত্তর: {q.answer})</p>}
            </div>
            <button type="button" onClick={() => updateData((p) => ({ ...p, questions: p.questions.filter((x) => x.id !== q.id) }))} className="no-print text-slate-400 hover:text-rose-700 cursor-pointer h-fit"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

// 7. Inventory
export const InventoryPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [form, setForm] = useState({ name: '', category: 'furniture' as 'furniture' | 'books' | 'kitchen' | 'electronics' | 'stationery', quantity: 10, unit: 'টি', unitPrice: 500 });
  const totalVal = data.inventory.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  return (
    <div>
      <PrintHeader title="মাদ্রাসা ইনভেন্টরি ও সম্পদ তালিকা" />
      <PageHeader title="ইনভেন্টরি ও স্টোর ব্যবস্থাপনা" subtitle={`মোট আনুমানিক সম্পদ মূল্য: ${formatTaka(totalVal, lang)}`} showPrint />
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        updateData((p) => ({ ...p, inventory: [{ id: uid('inv'), ...form, condition: 'good', lastUpdated: todayISO() }, ...p.inventory] }));
        setForm({ ...form, name: '' });
      }} className="no-print bg-white border border-slate-200 rounded-xl p-4 mb-5 grid sm:grid-cols-5 gap-3">
        <input required className={`${inputCls} sm:col-span-2`} placeholder="মালামালের নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="number" className={inputCls} placeholder="সংখ্যা" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
        <input type="number" className={inputCls} placeholder="একক মূল্য" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: Number(e.target.value) })} />
        <button type="submit" className={btnPrimary}>+ যোগ করুন</button>
      </form>
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left">
            <th className="py-3 px-4">নাম</th><th className="py-3 px-4">ধরন</th><th className="py-3 px-4 text-right">পরিমাণ</th><th className="py-3 px-4 text-right">মোট মূল্য</th><th className="py-3 px-4">অবস্থা</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.inventory.map((i) => (
              <tr key={i.id}>
                <td className="py-3 px-4 font-semibold">{i.name}</td>
                <td className="py-3 px-4 text-xs text-slate-500">{i.category}</td>
                <td className="py-3 px-4 text-right tabular-nums text-xs">{formatNum(i.quantity, lang)} {i.unit}</td>
                <td className="py-3 px-4 text-right font-bold tabular-nums">{formatTaka(i.quantity * i.unitPrice, lang)}</td>
                <td className="py-3 px-4"><StatusLabel tone={i.condition === 'good' ? 'green' : i.condition === 'fair' ? 'amber' : 'red'}>{i.condition === 'good' ? 'ভালো' : i.condition === 'fair' ? 'মধ্যম' : 'মেরামত প্রয়োজন'}</StatusLabel></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 8. Mosque Fund
export const MosquePage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [form, setForm] = useState({ type: 'income' as 'income' | 'expense', category: 'জুমআর কালেকশন', description: '', amount: 1000 });
  const inc = data.mosqueEntries.filter((m) => m.type === 'income').reduce((s, m) => s + m.amount, 0);
  const exp = data.mosqueEntries.filter((m) => m.type === 'expense').reduce((s, m) => s + m.amount, 0);
  return (
    <div>
      <PrintHeader title="মসজিদ তহবিল আয়-ব্যয়" />
      <PageHeader title="মসজিদ ফান্ড ব্যবস্থাপনা" subtitle="জুমআর দান বাক্স, ইমাম-মুয়াজ্জিন সম্মানী ও মসজিদের রক্ষণাবেক্ষণ" showPrint />
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">মোট আয়</p><p className="text-xl font-bold text-emerald-700 tabular-nums">{formatTaka(inc, lang)}</p></div>
        <div className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">মোট ব্যয়</p><p className="text-xl font-bold text-rose-700 tabular-nums">{formatTaka(exp, lang)}</p></div>
        <div className="bg-[#064E3B] text-white rounded-xl p-4"><p className="text-xs text-emerald-200">মসজিদ স্থিতি</p><p className="text-xl font-bold tabular-nums">{formatTaka(inc - exp, lang)}</p></div>
      </div>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!form.description.trim()) return;
        updateData((p) => ({ ...p, mosqueEntries: [{ id: uid('mq'), date: todayISO(), ...form }, ...p.mosqueEntries] }));
        setForm({ ...form, description: '' });
      }} className="no-print bg-white border border-slate-200 rounded-xl p-4 mb-5 grid sm:grid-cols-5 gap-3">
        <select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'income' | 'expense' })}><option value="income">আয়</option><option value="expense">ব্যয়</option></select>
        <input className={inputCls} placeholder="খাত" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <input required className={inputCls} placeholder="বিবরণ" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input type="number" className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
        <button type="submit" className={btnPrimary}>এন্ট্রি</button>
      </form>
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left"><th className="py-3 px-4">তারিখ</th><th className="py-3 px-4">খাত ও বিবরণ</th><th className="py-3 px-4 text-right">পরিমাণ</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.mosqueEntries.map((m) => (
              <tr key={m.id}>
                <td className="py-3 px-4 text-xs text-slate-500">{m.date}</td>
                <td className="py-3 px-4"><p className="font-semibold">{m.category}</p><p className="text-xs text-slate-500">{m.description}</p></td>
                <td className={`py-3 px-4 text-right font-bold tabular-nums ${m.type === 'income' ? 'text-emerald-800' : 'text-rose-700'}`}>{m.type === 'income' ? '+' : '-'}{formatTaka(m.amount, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 9. Student Savings
export const SavingsPage: React.FC = () => {
  const { data, updateData, lang } = useMadrasaStore();
  const [form, setForm] = useState({ studentId: data.students[0]?.id || '', type: 'deposit' as 'deposit' | 'withdraw', amount: 500, note: '' });
  const totalSaved = data.savingsEntries.reduce((s, e) => s + (e.type === 'deposit' ? e.amount : -e.amount), 0);
  return (
    <div>
      <PrintHeader title="ছাত্র সঞ্চয় ও হাতখরচ লেজার" />
      <PageHeader title="ছাত্র সঞ্চয় (হাতখরচ হিসাব)" subtitle={`আবাসিক শিক্ষার্থীদের মোট গচ্ছিত সঞ্চয়: ${formatTaka(totalSaved, lang)}`} showPrint />
      <form onSubmit={(e) => {
        e.preventDefault();
        updateData((p) => ({ ...p, savingsEntries: [{ id: uid('sv'), date: todayISO(), ...form }, ...p.savingsEntries] }));
        setForm({ ...form, note: '' });
      }} className="no-print bg-white border border-slate-200 rounded-xl p-4 mb-5 grid sm:grid-cols-5 gap-3">
        <select className={inputCls} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>{data.students.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}</select>
        <select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'deposit' | 'withdraw' })}><option value="deposit">জমা</option><option value="withdraw">উত্তোলন</option></select>
        <input type="number" className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
        <input className={inputCls} placeholder="মন্তব্য" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        <button type="submit" className={btnPrimary}>সংরক্ষণ</button>
      </form>
      <div className="print-surface bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 text-left"><th className="py-3 px-4">তারিখ</th><th className="py-3 px-4">শিক্ষার্থী</th><th className="py-3 px-4">বিবরণ</th><th className="py-3 px-4 text-right">পরিমাণ</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.savingsEntries.map((sv) => {
              const stu = data.students.find((s) => s.id === sv.studentId);
              return (
                <tr key={sv.id}>
                  <td className="py-3 px-4 text-xs text-slate-500">{sv.date}</td>
                  <td className="py-3 px-4 font-semibold">{stu?.nameBn || '-'}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{sv.note}</td>
                  <td className={`py-3 px-4 text-right font-bold tabular-nums ${sv.type === 'deposit' ? 'text-emerald-800' : 'text-rose-700'}`}>{sv.type === 'deposit' ? '+' : '-'}{formatTaka(sv.amount, lang)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
