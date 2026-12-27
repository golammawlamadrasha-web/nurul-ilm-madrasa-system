import type { Language, RouteKey, UserRole, FundType, DepartmentId } from './types';

export const ROLE_LABELS: Record<UserRole, Record<Language, string>> = {
  admin: { bn: 'মুহতামিম / অ্যাডমিন', en: 'Muhtamim / Admin', ar: 'المدير / المشرف' },
  teacher: { bn: 'উস্তাদ / শিক্ষক', en: 'Ustad / Teacher', ar: 'الأستاذ / المعلم' },
  accountant: { bn: 'হিসাবরক্ষক / কোষাধ্যক্ষ', en: 'Accountant', ar: 'المحاسب' },
  parent: { bn: 'অভিভাবক', en: 'Guardian / Parent', ar: 'ولي الأمر' },
};

export const FUND_LABELS: Record<FundType, Record<Language, string>> = {
  general: { bn: 'সাধারণ তহবিল', en: 'General Fund', ar: 'الصندوق العام' },
  zakat: { bn: 'যাকাত তহবিল', en: 'Zakat Fund', ar: 'صندوق الزكاة' },
  lillah: { bn: 'লিল্লাহ বোর্ডিং', en: 'Lillah Boarding', ar: 'صندوق الإطعام (لله)' },
  orphan: { bn: 'এতিম তহবিল', en: 'Orphan Fund', ar: 'صندوق الأيتام' },
  mosque: { bn: 'মসজিদ তহবিল', en: 'Mosque Fund', ar: 'صندوق المسجد' },
};

export const DEPT_LABELS: Record<DepartmentId, Record<Language, string>> = {
  nurani: { bn: 'নূরানী', en: 'Nurani', ar: 'النوراني' },
  hifz: { bn: 'হিফজুল কুরআন', en: 'Hifzul Quran', ar: 'تحفيظ القرآن' },
  kitab: { bn: 'কিতাব (কওমি)', en: 'Kitab (Qawmi)', ar: 'الكتب (القومي)' },
  alia: { bn: 'আলিয়া', en: 'Alia', ar: 'العالية' },
};

export const NAV_LABELS: Record<RouteKey, Record<Language, string>> = {
  dashboard: { bn: 'ড্যাশবোর্ড', en: 'Dashboard', ar: 'لوحة التحكم' },
  departments: { bn: 'বিভাগ ও ক্লাস', en: 'Departments & Classes', ar: 'الأقسام والفصول' },
  admission: { bn: 'ভর্তি ব্যবস্থাপনা', en: 'Admissions', ar: 'القبول والتسجيل' },
  students: { bn: 'শিক্ষার্থী তালিকা', en: 'Students', ar: 'الطلاب' },
  teachers: { bn: 'শিক্ষক ও কর্মচারী', en: 'Teachers & Staff', ar: 'الأساتذة والموظفون' },
  attendance: { bn: 'হাজিরা ও স্ক্যান', en: 'Attendance', ar: 'الحضور والانصراف' },
  fees: { bn: 'ফি ও বকেয়া', en: 'Fees & Dues', ar: 'الرسوم والمستحقات' },
  accounts: { bn: 'হিসাব ও ফান্ড', en: 'Accounts & Funds', ar: 'الحسابات والصناديق' },
  exams: { bn: 'পরীক্ষা ও ফলাফল', en: 'Exams & Results', ar: 'الامتحانات والنتائج' },
  routine: { bn: 'সাপ্তাহিক রুটিন', en: 'Class Routine', ar: 'الجدول الأسبوعي' },
  hifz: { bn: 'হিফজ ট্র্যাকিং', en: 'Hifz Tracking', ar: 'متابعة الحفظ' },
  hostel: { bn: 'হোস্টেল ও খাবার', en: 'Hostel & Meals', ar: 'السكن والطعام' },
  library: { bn: 'লাইব্রেরি', en: 'Library', ar: 'المكتبة' },
  transport: { bn: 'পরিবহন', en: 'Transport', ar: 'المواصلات' },
  health: { bn: 'স্বাস্থ্য রেকর্ড', en: 'Health Records', ar: 'السجلات الصحية' },
  notices: { bn: 'নোটিশ ও SMS', en: 'Notices & SMS', ar: 'الإعلانات والرسائل' },
  parent_portal: { bn: 'অভিভাবক পোর্টাল', en: 'Parent Portal', ar: 'بوابة ولي الأمر' },
  teacher_portal: { bn: 'শিক্ষক পোর্টাল', en: 'Teacher Portal', ar: 'بوابة الأستاذ' },
  certificates: { bn: 'সনদ ও TC', en: 'Certificates & TC', ar: 'الشهادات والنقل' },
  promotion: { bn: 'প্রমোশন', en: 'Promotion', ar: 'الترقية السنوية' },
  events: { bn: 'ইভেন্ট ক্যালেন্ডার', en: 'Events', ar: 'الفعاليات' },
  lessons: { bn: 'দৈনিক পাঠ মূল্যায়ন', en: 'Daily Lessons', ar: 'تقييم الدروس' },
  questions: { bn: 'প্রশ্ন ব্যাংক', en: 'Question Bank', ar: 'بنك الأسئلة' },
  inventory: { bn: 'ইনভেন্টরি ও স্টোর', en: 'Inventory', ar: 'المخزون' },
  mosque: { bn: 'মসজিদ ফান্ড', en: 'Mosque Fund', ar: 'صندوق المسجد' },
  savings: { bn: 'ছাত্র সঞ্চয়', en: 'Student Savings', ar: 'مدخرات الطلاب' },
  reports: { bn: 'রিপোর্ট সমূহ', en: 'Reports', ar: 'التقارير' },
  settings: { bn: 'সেটিংস ও ব্যাকআপ', en: 'Settings & Backup', ar: 'الإعدادات والنسخ' },
  admission_exam: { bn: 'ভর্তি পরীক্ষা ও লটারি', en: 'Admission Exam & Lottery', ar: 'امتحان القبول والقرعة' },
  student_book: { bn: 'স্টুডেন্ট বুক / ডায়েরি', en: 'Student Book / Diary', ar: 'دفتر الطالب اليومي' },
  board_reg: { bn: 'বোর্ড রেজিস্ট্রেশন', en: 'Board Registration', ar: 'تسجيل المجلس' },
  registers: { bn: 'রেজিস্টার বই', en: 'Register Books', ar: 'دفاتر السجلات' },
  accounting_pro: { bn: 'ভাউচার ও ব্যালেন্স শিট', en: 'Vouchers & Balance Sheet', ar: 'السندات والميزانية' },
  loans: { bn: 'ঋণ ও কর্জ হিসাব', en: 'Loan Ledger', ar: 'حساب القروض' },
  provident_fund: { bn: 'প্রভিডেন্ট ফান্ড', en: 'Provident Fund', ar: 'صندوق الادخار' },
  coaching: { bn: 'কোচিং ব্যাচ হিসাব', en: 'Coaching Batches', ar: 'حسابات الدروس' },
  public_site: { bn: 'ওয়েবসাইট ও অনলাইন ভর্তি', en: 'Public Website & Apply', ar: 'الموقع العام' },
  activity_log: { bn: 'অ্যাক্টিভিটি লগ', en: 'Activity Log', ar: 'سجل النشاط' },
  holidays: { bn: 'ছুটির ক্যালেন্ডার', en: 'Holidays & Leave', ar: 'العطل والإجازات' },
  syllabus: { bn: 'সিলেবাস ট্র্যাকার', en: 'Syllabus Tracker', ar: 'خطة المنهج' },
  akhlaq: { bn: 'আখলাক ও চরিত্র রিপোর্ট', en: 'Akhlaq / Character Report', ar: 'تقرير الأخلاق' },
  alumni: { bn: 'ফারেগীন / প্রাক্তন ছাত্র', en: 'Graduates & Alumni', ar: 'الخريجون' },
  donate: { bn: 'অনলাইন দান ও যাকাত', en: 'Online Donation', ar: 'التبرع الإلكتروني' },
};

export const UI_TEXT = {
  appBrand: { bn: 'নূরুল ইলম', en: 'Nurul Ilm', ar: 'نور العلم' },
  appSub: { bn: 'মাদ্রাসা ইআরপি', en: 'Madrasa ERP', ar: 'نظام المدارس' },
  searchPlaceholder: {
    bn: 'মডিউল, শিক্ষার্থী বা রোল খুঁজুন...',
    en: 'Search module, student or roll...',
    ar: 'ابحث عن قسم أو طالب...',
  },
  logout: { bn: 'লগআউট', en: 'Logout', ar: 'خروج' },
  print: { bn: 'প্রিন্ট করুন', en: 'Print', ar: 'طباعة' },
  save: { bn: 'সংরক্ষণ করুন', en: 'Save', ar: 'حفظ' },
  cancel: { bn: 'বাতিল', en: 'Cancel', ar: 'إلغاء' },
  add: { bn: 'নতুন যোগ করুন', en: 'Add New', ar: 'إضافة جديد' },
  edit: { bn: 'সম্পাদনা', en: 'Edit', ar: 'تعديل' },
  delete: { bn: 'মুছুন', en: 'Delete', ar: 'حذف' },
  actions: { bn: 'কার্যক্রম', en: 'Actions', ar: 'إجراءات' },
  status: { bn: 'অবস্থা', en: 'Status', ar: 'الحالة' },
  totalStudents: { bn: 'মোট শিক্ষার্থী', en: 'Total Students', ar: 'إجمالي الطلاب' },
  totalTeachers: { bn: 'শিক্ষক ও কর্মচারী', en: 'Teachers & Staff', ar: 'الأساتذة والموظفون' },
  totalClasses: { bn: 'মোট ক্লাস / জামাত', en: 'Total Classes', ar: 'إجمالي الفصول' },
  todayAttendance: { bn: 'আজকের হাজিরা', en: "Today's Attendance", ar: 'حضور اليوم' },
  monthlyIncome: { bn: 'মাসিক আয়', en: 'Monthly Income', ar: 'الدخل الشهري' },
  totalDues: { bn: 'মোট বকেয়া ফি', en: 'Total Fee Dues', ar: 'إجمالي المستحقات' },
  syncCloud: { bn: 'ক্লাউডে সিঙ্ক', en: 'Sync to Cloud', ar: 'مزامنة السحابة' },
  localMode: { bn: 'ডেমো মোড', en: 'Demo Mode', ar: 'وضع التجربة' },
  cloudMode: { bn: 'ফায়ারবেস যুক্ত', en: 'Cloud Connected', ar: 'متصل بالسحابة' },
  all: { bn: 'সকল', en: 'All', ar: 'الكل' },
  taka: { bn: '৳', en: '৳', ar: '৳' },
  noData: { bn: 'কোনো তথ্য পাওয়া যায়নি', en: 'No records found', ar: 'لا توجد بيانات' },
  quickActions: { bn: 'দ্রুত কার্যক্রম', en: 'Quick Actions', ar: 'إجراءات سريعة' },
  recentNotices: { bn: 'সাম্প্রতিক নোটিশ', en: 'Recent Notices', ar: 'أحدث الإعلانات' },
  duesList: { bn: 'বকেয়া তালিকা', en: 'Fee Dues Summary', ar: 'قائمة المستحقات' },
} as const;

export function t(key: keyof typeof UI_TEXT, lang: Language): string {
  return UI_TEXT[key][lang] || UI_TEXT[key].bn;
}
