import React, { useState } from 'react';
import { ShieldCheck, GraduationCap, Wallet, Users, LogIn } from 'lucide-react';
import { useMadrasaStore } from '../store/useMadrasaStore';
import { isFirebaseConfigured } from '../firebase';
import { ROLE_LABELS } from '../i18n';
import type { Language, UserRole } from '../types';
import { BrandLogo } from './ui/Shared';

export const LoginScreen: React.FC = () => {
  const { data, lang, setLang, loginDemo, loginGoogle, cloudMessage } = useMadrasaStore();
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogle = async () => {
    setErrorMsg(null);
    setLoadingGoogle(true);
    try {
      await loginGoogle();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google সাইন-ইন সম্পন্ন করা যায়নি। অনুগ্রহ করে ডেমো রোলে প্রবেশ করুন।'
      );
    } finally {
      setLoadingGoogle(false);
    }
  };

  const roles: {
    role: UserRole;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      role: 'admin',
      desc: 'সম্পূর্ণ ড্যাশবোর্ড, সব মডিউল, হিসাব, ফলাফল ও সেটিংস',
      icon: <ShieldCheck className="w-5 h-5 text-emerald-700" />,
    },
    {
      role: 'teacher',
      desc: 'হাজিরা, হিফজ সবক, দৈনিক পাঠ, রুটিন ও নম্বর এন্ট্রি',
      icon: <GraduationCap className="w-5 h-5 text-emerald-700" />,
    },
    {
      role: 'accountant',
      desc: 'ফি আদায়, বকেয়া তালিকা, যাকাত/লিল্লাহ ফান্ড ও পে-রোল',
      icon: <Wallet className="w-5 h-5 text-emerald-700" />,
    },
    {
      role: 'parent',
      desc: 'সন্তানের হাজিরা, হিফজ অগ্রগতি, বেতন ও ফলাফল পোর্টাল',
      icon: <Users className="w-5 h-5 text-emerald-700" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F6F4] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white rounded-2xl border border-slate-200 overflow-hidden grid lg:grid-cols-12 items-stretch shadow-sm">
        {/* Left Islamic Deep-Green Panel */}
        <div className="lg:col-span-5 islamic-pattern text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <BrandLogo size={44} light />
              <div>
                <p className="text-lg font-bold tracking-tight leading-tight">নূরুল ইলম</p>
                <p className="text-xs text-emerald-200">কওমি মাদ্রাসা ইআরপি</p>
              </div>
            </div>

            <p className="font-arabic text-2xl text-amber-300/95 mb-3">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold leading-snug mb-3 text-balance">
              {data.settings.nameBn}
            </h1>
            <p className="text-sm text-emerald-100/90 leading-relaxed mb-6">
              নূরানী, হিফজ, কিতাব ও আলিয়া বিভাগের জন্য সমন্বিত বাংলা-ফার্স্ট মাদ্রাসা
              ব্যবস্থাপনা সিস্টেম — হাজিরা, ফি, যাকাত ও লিল্লাহ ফান্ড, পরীক্ষা, হোস্টেল,
              লাইব্রেরি এবং অভিভাবক পোর্টাল এক প্ল্যাটফর্মে।
            </p>
          </div>

          <div className="pt-6 border-t border-white/15 space-y-1.5 text-xs text-emerald-100/85">
            <p>শিক্ষাবর্ষ: {data.settings.academicYear} · {data.settings.hijriYear}</p>
            <p>{data.settings.addressBn}</p>
            <p>{data.settings.eiinOrRegNo} · ফোন: {data.settings.phone}</p>
          </div>
        </div>

        {/* Right Login Controls */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">সিস্টেমে প্রবেশ করুন</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                তাৎক্ষণিক ডেমো রোল বেছে নিন অথবা Google দিয়ে সাইন-ইন করুন
              </p>
            </div>
            <div className="flex items-center bg-slate-100 rounded-lg p-1 shrink-0">
              {(['bn', 'en', 'ar'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    lang === code
                      ? 'bg-white text-emerald-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {code === 'bn' ? 'বাংলা' : code === 'en' ? 'EN' : 'عربي'}
                </button>
              ))}
            </div>
          </div>

          {/* Demo Role Grid */}
          <p className="text-xs font-semibold text-slate-600 mb-3">
            তাৎক্ষণিক ডেমো লগইন (স্থানীয় ডাটা ও অফলাইন সাপোর্ট)
          </p>
          <div className="grid sm:grid-cols-2 gap-3 mb-6">
            {roles.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => loginDemo(item.role)}
                className="text-left p-4 rounded-xl border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/40 transition-colors flex items-start gap-3 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 group-hover:bg-emerald-100 transition-colors">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">
                    {ROLE_LABELS[item.role][lang]}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-snug">{item.desc}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="relative flex py-2 items-center mb-4">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink-0 mx-3 text-xs text-slate-400">অথবা ক্লাউড অ্যাকাউন্ট</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loadingGoogle || !isFirebaseConfigured}
            className="w-full py-3 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogIn className="w-4 h-4 text-emerald-700" />
            {loadingGoogle
              ? 'সাইন-ইন হচ্ছে...'
              : 'Google দিয়ে লগইন করুন (Firebase Auth & Firestore)'}
          </button>

          {(errorMsg || cloudMessage) && (
            <p className="mt-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {errorMsg || cloudMessage}
            </p>
          )}

          <p className="mt-5 text-[11px] text-slate-400 text-center">
            ফ্রি Firebase Spark প্ল্যান (`*.web.app`) প্রস্তুত · সব তথ্য স্বয়ংক্রিয়ভাবে আপনার
            ব্রাউজারে সংরক্ষিত থাকে এবং চাইলে Google লগইনের পর Firestore-এ সিঙ্ক করা যায়।
          </p>
        </div>
      </div>
    </div>
  );
};
