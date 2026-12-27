import React, { useState, useRef } from 'react';
import { Download, Upload, RotateCcw, CloudUpload, CloudDownload, LogIn, CheckCircle2 } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { isFirebaseConfigured, firebaseConfig } from '../firebase';
import { downloadJson, todayISO } from '../utils/format';
import type { MadrasaData } from '../types';
import { PageHeader, btnPrimary, btnSecondary, inputCls, labelCls } from '../components/ui/Shared';

export const SettingsPage: React.FC = () => {
  const {
    data,
    updateData,
    firebaseUser,
    cloudStatus,
    cloudMessage,
    loginGoogle,
    syncToCloud,
    pullFromCloud,
    resetDemoData,
    importJsonData,
  } = useMadrasaStore();

  const [form, setForm] = useState(data.settings);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateData((prev) => ({ ...prev, settings: form }));
    setNotice('প্রতিষ্ঠানের তথ্য সফলভাবে সংরক্ষিত হয়েছে।');
    setTimeout(() => setNotice(null), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as MadrasaData;
        importJsonData(parsed);
        setNotice('ব্যাকআপ JSON সফলভাবে রিস্টোর হয়েছে।');
      } catch {
        setNotice('ভুল JSON ফাইল — অনুগ্রহ করে সঠিক ব্যাকআপ ফাইল নির্বাচন করুন।');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="সেটিংস, ব্যাকআপ ও Firebase ক্লাউড সিঙ্ক"
        subtitle="প্রতিষ্ঠানের তথ্য, JSON ব্যাকআপ/রিস্টোর, ফ্রি Firebase Spark ডিপ্লয় ও ডেমো রিসেট"
      />

      {(notice || cloudMessage) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{notice || cloudMessage}</span>
        </div>
      )}

      {/* Institution Info */}
      <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900">প্রতিষ্ঠানের তথ্য</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={labelCls}>মাদ্রাসার নাম (বাংলা)</label><input className={inputCls} value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} /></div>
          <div><label className={labelCls}>মাদ্রাসার নাম (ইংরেজি)</label><input className={inputCls} value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} /></div>
          <div><label className={labelCls}>মাদ্রাসার নাম (আরবি)</label><input className={`${inputCls} font-arabic`} value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} /></div>
          <div><label className={labelCls}>মুহতামিমের নাম</label><input className={inputCls} value={form.muhtamimName} onChange={(e) => setForm({ ...form, muhtamimName: e.target.value })} /></div>
          <div><label className={labelCls}>শিক্ষাবর্ষ</label><input className={inputCls} value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} /></div>
          <div><label className={labelCls}>হিজরি সন</label><input className={inputCls} value={form.hijriYear} onChange={(e) => setForm({ ...form, hijriYear: e.target.value })} /></div>
          <div><label className={labelCls}>ফোন</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label className={labelCls}>বেফাক / নিবন্ধন কোড</label><input className={inputCls} value={form.eiinOrRegNo} onChange={(e) => setForm({ ...form, eiinOrRegNo: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelCls}>ঠিকানা</label><input className={inputCls} value={form.addressBn} onChange={(e) => setForm({ ...form, addressBn: e.target.value })} /></div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className={btnPrimary}>তথ্য সংরক্ষণ করুন</button>
        </div>
      </form>

      {/* Firebase Cloud Sync */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">Firebase Firestore ক্লাউড সিঙ্ক (Spark ফ্রি প্ল্যান)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              প্রজেক্ট: <span className="font-mono">{isFirebaseConfigured ? firebaseConfig.projectId : 'কনফিগার করা নেই'}</span> · অবস্থা: <strong>{cloudStatus}</strong>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {!firebaseUser ? (
            <button type="button" onClick={() => void loginGoogle()} className={btnPrimary}>
              <LogIn className="w-4 h-4" /> Google দিয়ে লগইন করুন
            </button>
          ) : (
            <>
              <button type="button" onClick={() => void syncToCloud()} className={btnPrimary} disabled={cloudStatus === 'syncing'}>
                <CloudUpload className="w-4 h-4" /> ক্লাউডে সেভ করুন (Sync)
              </button>
              <button type="button" onClick={() => void pullFromCloud()} className={btnSecondary} disabled={cloudStatus === 'syncing'}>
                <CloudDownload className="w-4 h-4" /> ক্লাউড থেকে লোড করুন
              </button>
            </>
          )}
        </div>
        {firebaseUser && (
          <p className="text-xs text-slate-600">
            লগইনকৃত অ্যাকাউন্ট: <strong>{firebaseUser.email}</strong>
          </p>
        )}
      </div>

      {/* Backup / Restore JSON */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900">স্থানীয় ব্যাকআপ ও ডেমো রিসেট</h3>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => downloadJson(`nurul-ilm-backup-${todayISO()}.json`, data)}
            className={btnSecondary}
          >
            <Download className="w-4 h-4" /> ব্যাকআপ এক্সপোর্ট (JSON)
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className={btnSecondary}
          >
            <Upload className="w-4 h-4" /> ব্যাকআপ ইমপোর্ট (JSON)
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setForm(data.settings);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> ডেমো ডাটা রিসেট করুন
          </button>
        </div>
      </div>
    </div>
  );
};
