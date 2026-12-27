import React from 'react';
import { Printer, X } from 'lucide-react';
import { useMadrasaStore } from '../../store/useMadrasaStore';
import { printPage, formatNum } from '../../utils/format';

export const BrandLogo: React.FC<{ size?: number; light?: boolean }> = ({
  size = 38,
  light = false,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect
      x="2"
      y="2"
      width="44"
      height="44"
      rx="12"
      fill={light ? 'rgba(255,255,255,0.14)' : '#064E3B'}
      stroke={light ? 'rgba(255,255,255,0.28)' : '#047857'}
      strokeWidth="1.5"
    />
    {/* 8-point geometric Islamic star */}
    <path
      d="M24 7L28.2 13.8L36 12L34.2 19.8L41 24L34.2 28.2L36 36L28.2 34.2L24 41L19.8 34.2L12 36L13.8 28.2L7 24L13.8 19.8L12 12L19.8 13.8L24 7Z"
      fill="none"
      stroke="#F59E0B"
      strokeWidth="1.5"
      strokeOpacity="0.85"
    />
    {/* Open book / Quran silhouette */}
    <path
      d="M15.5 29.5V19.5C15.5 19.5 19 18.2 24 20.6C29 18.2 32.5 19.5 32.5 19.5V29.5C32.5 29.5 29 28.2 24 30.6C19 28.2 15.5 29.5 15.5 29.5Z"
      fill="#ECFDF5"
      stroke="#ECFDF5"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path d="M24 20.6V30.6" stroke="#064E3B" strokeWidth="1.5" />
    <circle cx="24" cy="15.2" r="2.1" fill="#F59E0B" />
  </svg>
);

export const PrintHeader: React.FC<{ title: string; subtitle?: string }> = ({
  title,
  subtitle,
}) => {
  const { data } = useMadrasaStore();
  return (
    <div className="print-only mb-6 border-b-2 border-emerald-900 pb-4 text-center">
      <p className="font-arabic text-lg text-emerald-900 mb-1">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
      <h1 className="text-2xl font-bold text-slate-900">{data.settings.nameBn}</h1>
      <p className="text-xs text-slate-600">{data.settings.addressBn} · ফোন: {data.settings.phone}</p>
      <div className="mt-3 inline-block border border-emerald-800 px-4 py-1 text-sm font-semibold text-emerald-900">
        {title}
      </div>
      {subtitle && <p className="text-xs text-slate-600 mt-1">{subtitle}</p>}
    </div>
  );
};

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  showPrint?: boolean;
}> = ({ title, subtitle, actions, showPrint = false }) => {
  return (
    <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {showPrint && (
          <button
            type="button"
            onClick={printPage}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            প্রিন্ট
          </button>
        )}
        {actions}
      </div>
    </div>
  );
};

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: 'emerald' | 'amber' | 'sky' | 'rose' | 'teal' | 'slate';
  isTaka?: boolean;
  onClick?: () => void;
}> = ({ label, value, sublabel, icon, accent = 'emerald', isTaka = false, onClick }) => {
  const { lang } = useMadrasaStore();
  const accentMap = {
    emerald: 'bg-emerald-50 text-emerald-700',
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
    sky: 'bg-sky-50 text-sky-700',
    rose: 'bg-rose-50 text-rose-700',
    slate: 'bg-slate-100 text-slate-700',
  };

  const formatted =
    typeof value === 'number'
      ? `${isTaka ? '৳ ' : ''}${formatNum(value, lang)}`
      : value;

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') onClick();
            }
          : undefined
      }
      className={`bg-white border border-slate-200/80 rounded-xl p-4 flex items-center gap-3.5 transition-colors ${
        onClick ? 'cursor-pointer hover:border-emerald-300 hover:bg-emerald-50/20' : ''
      }`}
    >
      <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${accentMap[accent]}`}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
        <p className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums leading-tight mt-0.5 truncate">
          {formatted}
        </p>
        {sublabel && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{sublabel}</p>}
      </div>
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, size = 'md', children }) => {
  if (!open) return null;
  const maxW = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  }[size];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[1px] no-print">
      <div
        className={`w-full ${maxW} bg-white rounded-xl border border-slate-200 shadow-xl max-h-[90vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 shrink-0">
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

export const StatusLabel: React.FC<{
  tone: 'green' | 'amber' | 'red' | 'slate' | 'blue';
  children: React.ReactNode;
}> = ({ tone, children }) => {
  const styles = {
    green: 'text-emerald-700 font-semibold',
    amber: 'text-amber-700 font-semibold',
    red: 'text-rose-700 font-semibold',
    slate: 'text-slate-600 font-medium',
    blue: 'text-sky-700 font-semibold',
  };
  return <span className={`text-xs whitespace-nowrap ${styles[tone]}`}>{children}</span>;
};

export const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700 transition-colors';

export const labelCls = 'block text-xs font-semibold text-slate-700 mb-1';

export const btnPrimary =
  'inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50';

export const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50';

export const btnDanger =
  'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer';
