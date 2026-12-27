import type { Language } from '../types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatNum(value: number, lang: Language = 'bn'): string {
  const formatted = new Intl.NumberFormat('en-IN').format(Math.round(value));
  return lang === 'bn' ? toBanglaDigits(formatted) : formatted;
}

export function formatTaka(value: number, lang: Language = 'bn'): string {
  return `৳ ${formatNum(value, lang)}`;
}

export function formatDate(isoDate: string, lang: Language = 'bn'): string {
  if (!isoDate) return '-';
  return lang === 'bn' ? toBanglaDigits(isoDate) : isoDate;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function currentMonthISO(): string {
  return new Date().toISOString().slice(0, 7);
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function calculateGrade(percent: number): {
  grade: string;
  gpa: number;
  labelBn: string;
} {
  if (percent >= 80) return { grade: 'A+', gpa: 5.0, labelBn: 'মুমতায' };
  if (percent >= 70) return { grade: 'A', gpa: 4.0, labelBn: 'জায়্যিদ জিদ্দান' };
  if (percent >= 60) return { grade: 'A-', gpa: 3.5, labelBn: 'জায়্যিদ' };
  if (percent >= 50) return { grade: 'B', gpa: 3.0, labelBn: 'মাকবুল (মধ্যম)' };
  if (percent >= 40) return { grade: 'C', gpa: 2.0, labelBn: 'মাকবুল' };
  if (percent >= 33) return { grade: 'D', gpa: 1.0, labelBn: 'উত্তীর্ণ' };
  return { grade: 'F', gpa: 0.0, labelBn: 'রাসিব (অকৃতকার্য)' };
}

export function countSmsSegments(text: string): {
  chars: number;
  isUnicode: boolean;
  segments: number;
} {
  const chars = text.length;
  const isUnicode = /[^\x00-\x7F]/.test(text);
  if (chars === 0) return { chars: 0, isUnicode, segments: 0 };
  if (isUnicode) {
    return {
      chars,
      isUnicode,
      segments: chars <= 70 ? 1 : Math.ceil(chars / 67),
    };
  }
  return {
    chars,
    isUnicode,
    segments: chars <= 160 ? 1 : Math.ceil(chars / 153),
  };
}

export function printPage() {
  window.print();
}

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
