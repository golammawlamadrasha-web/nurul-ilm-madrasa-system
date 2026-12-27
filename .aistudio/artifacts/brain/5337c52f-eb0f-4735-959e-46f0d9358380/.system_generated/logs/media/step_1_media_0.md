# GitHub-এ মাদ্রাসা ম্যানেজমেন্ট সিস্টেম — সোর্স কোড সংগ্রহ ও ফিচার রিপোর্ট

তারিখ: ২০২৬-১২-২৬ | সংগ্রহের জায়গা: `~/workspace/research/madrasa-github/repos/`

## সারসংক্ষেপ

- GitHub সার্চে (madrasa/madrasah/madrasha management, ERP, software, qawmi, hifz, maktab, islamic school ইত্যাদি ২২টি কুয়েরি) মোট **৬৭৪টি** আলাদা রিপো পাওয়া গেছে।
- এর মধ্যে মাদ্রাসা ম্যানেজমেন্ট-সংশ্লিষ্ট **434টি** রিপো বাছাই করা হয়েছে।
- **376টির সোর্স কোড ডাউনলোড (shallow clone) করা হয়েছে**, মোট সাইজ প্রায় **7.3G**।
- বাদ গেছে **58টি**: ৫৫টি একদম খালি রিপো (কোনো কোড নেই), ৩টি অতিরিক্ত বড় (১৫১–৪৮০ MB, মূলত ডেটা/বাইনারি)। তালিকা পরিশিষ্টে আছে।
- প্রতিটি ডাউনলোড করা রিপোর README ও ফাইল-কাঠামো স্ক্যান করে ফিচার বের করা হয়েছে। কোনো কোড চালানো/ইনস্টল করা হয়নি।
- সতর্কতা: বেশিরভাগ রিপো ছাত্র/নতুন ডেভেলপারের প্রজেক্ট, স্টার ০–২। ফিচার তালিকা README/কাঠামো থেকে নেওয়া — সব ফিচার সত্যিই কাজ করে কিনা যাচাই করা হয়নি। লাইসেন্স না থাকলে কোড সরাসরি কপি করা যাবে না, শুধু আইডিয়া/ফিচার নেওয়া যাবে।

## সবচেয়ে ফিচার-সমৃদ্ধ সিস্টেম (সেরা ৮)

### [imranbru99/orphanage-madrasa-management-system](https://github.com/imranbru99/orphanage-madrasa-management-system)
Laravel 13 + Filament, বাংলাদেশের এতিমখানা/লিল্লাহ বোর্ডিং মাদ্রাসার জন্য ২২ মডিউল, শরিয়াহ-সম্মত হিসাব (যাকাত আলাদা), বাংলা/English/আরবি RTL, পাবলিক ওয়েবসাইট, ৩ পোর্টাল, ডেমো অ্যাকাউন্ট। স্ক্যানে সবচেয়ে বেশি ফিচার (২৯/৩১ ক্যাটাগরি)।
- স্টার: 0 | ভাষা: PHP | আপডেট: 2026-12-10 | ফিচার ক্যাটাগরি: 29
- ফিচার: ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, কিতাব/Kitab-Qawmi, নূরানী/Noorani, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, ID কার্ড/ID Card, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, মাল্টি-টেন্যান্ট/SaaS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, স্বাস্থ্য/Health, এতিম/Orphan-Stipend, মসজিদ/Masjid, ব্যাকআপ/Backup-Security, অনলাইন পেমেন্ট/Payment

### [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0)
কওমি মাদ্রাসা ERP, ১,৫৭০ ফাইল, মোবাইল অ্যাপ (Capacitor/Android) + পোর্টাল + API ডকস।
- স্টার: 0 | ভাষা: TypeScript | আপডেট: 2026-11-11 | ফিচার ক্যাটাগরি: 26
- ফিচার: ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, কিতাব/Kitab-Qawmi, নূরানী/Noorani, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, মাল্টি-টেন্যান্ট/SaaS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, পরিবহন/Transport, ব্যাকআপ/Backup-Security, অনলাইন পেমেন্ট/Payment

### [mehedi-it/eduangon](https://github.com/mehedi-it/eduangon)
EduAngon — স্কুল+মাদ্রাসা (হিফজ/কিতাব)+কোচিং মাল্টি-স্ট্রিম ERP, Next.js+Cloudflare, অফলাইন PWA সিঙ্ক, ডাবল-এন্ট্রি ফি লেজার, লাইভ ডেমো আছে।
- স্টার: 0 | ভাষা: TypeScript | আপডেট: 2026-11-29 | ফিচার ক্যাটাগরি: 26
- ফিচার: ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, কিতাব/Kitab-Qawmi, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, ID কার্ড/ID Card, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, পরিবহন/Transport, এতিম/Orphan-Stipend, মসজিদ/Masjid, ব্যাকআপ/Backup-Security

### [naimsmahmud50-dotcom/Madrasha-Managemant-Softaware](https://github.com/naimsmahmud50-dotcom/Madrasha-Managemant-Softaware)
Flutter+Firebase, কওমি+আলিয়া দুই ধারা, হিফজ ট্র্যাকার (সবক/সবকী/আম্মোখতা, তাজউইদ গ্রেডিং), বাংলা SMS অটোমেশন, অফলাইন-ফার্স্ট, অভিভাবক ড্যাশবোর্ড।
- স্টার: 2 | ভাষা: Dart | আপডেট: 2026-11-07 | ফিচার ক্যাটাগরি: 24
- ফিচার: ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, কিতাব/Kitab-Qawmi, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, সার্টিফিকেট/Certificate, মাল্টি-টেন্যান্ট/SaaS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, পরিবহন/Transport, এতিম/Orphan-Stipend, ব্যাকআপ/Backup-Security

### [AhammadAnsar/Biddalok](https://github.com/AhammadAnsar/Biddalok)
বিদ্যালোক — বাংলাদেশের স্কুল/মাদ্রাসা/কলেজের অফলাইন-ফার্স্ট ERP (Windows ডেস্কটপ+PWA), ইবতেদায়ী/দাখিল/আলিম কারিকুলাম, GPA, ট্যাবুলেশন, ID কার্ড/অ্যাডমিট/সিট প্ল্যান/TC প্রিন্ট, উপবৃত্তি, এনক্রিপ্টেড ব্যাকআপ, Apache-2.0 লাইসেন্স। (solobd/Biddalok একই প্রজেক্টের আরেক কপি)
- স্টার: ? | ভাষা: TypeScript | আপডেট: 2026-12 | ফিচার ক্যাটাগরি: 23
- ফিচার: ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, ID কার্ড/ID Card, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, এতিম/Orphan-Stipend, ব্যাকআপ/Backup-Security

### [OpenMasjid-Solutions/OpenMasjidStudents](https://github.com/OpenMasjid-Solutions/OpenMasjidStudents)
মাদ্রাসা-ফার্স্ট ফি ম্যানেজমেন্ট: household/ভাইবোন লিংক, ইনভয়েস, লেজার, Stripe পেমেন্ট, বছর রোলওভার/প্রমোশন, Excel/CSV ইমপোর্ট। খুব বিস্তারিত README।
- স্টার: 5 | ভাষা: TypeScript | আপডেট: 2026-10-28 | ফিচার ক্যাটাগরি: 23
- ফিচার: ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, ওয়েবসাইট/Website-CMS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, স্বাস্থ্য/Health, মসজিদ/Masjid, ব্যাকআপ/Backup-Security, অনলাইন পেমেন্ট/Payment

### [labibfohayer/AMMS-project](https://github.com/labibfohayer/AMMS-project)
Django+Next.js এন্টারপ্রাইজ ERP, অটোমেটেড WhatsApp মেসেজ পাঠানো বিশেষ ফিচার।
- স্টার: 0 | ভাষা: TypeScript | আপডেট: 2026-11-21 | ফিচার ক্যাটাগরি: 21
- ফিচার: ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, হিফজ/Hifz-Quran, নূরানী/Noorani, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, সার্টিফিকেট/Certificate, মাল্টি-টেন্যান্ট/SaaS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, ব্যাকআপ/Backup-Security

### [emranmofficials/Mosque-Seba](https://github.com/emranmofficials/Mosque-Seba)
মসজিদ সেবা — Flutter অ্যান্ড্রয়েড অ্যাপ, ৩৭ মডিউল, মাদ্রাসা/মক্তব (হিফজ, হাজিরা, ফলাফল, বেতন), RBAC ১৬ রোল, অফলাইন+Supabase সিঙ্ক।
- স্টার: 0 | ভাষা: Dart | আপডেট: 2026-11-25 | ফিচার ক্যাটাগরি: 19
- ফিচার: ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, কিতাব/Kitab-Qawmi, নূরানী/Noorani, হোস্টেল/Hostel, SMS/WhatsApp/Notice, অফলাইন/Offline-PWA, রিপোর্ট/Reports, মসজিদ/Masjid, ব্যাকআপ/Backup-Security

## সম্মিলিত ফিচার মাস্টার-লিস্ট (সব সিস্টেম মিলিয়ে একটা বানানোর জন্য)

প্রতিটি ফিচার কয়টি রিপোতে পাওয়া গেছে এবং উদাহরণ রিপো:

| ফিচার | রিপো সংখ্যা | উদাহরণ |
|---|---|---|
| শিক্ষার্থী/Students | 236 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati) |
| রিপোর্ট/Reports | 236 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati) |
| পরীক্ষা/Exam | 214 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation) |
| শিক্ষক/Teachers | 181 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation) |
| ফলাফল/Results | 179 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati) |
| ফি/Fees | 176 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati) |
| হাজিরা/Attendance | 174 | [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation), [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0) |
| SMS/WhatsApp/Notice | 166 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati) |
| ব্যাকআপ/Backup-Security | 158 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation) |
| ভর্তি/Admission | 130 | [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation), [WahidulHaque/Madrasah-Management-System](https://github.com/WahidulHaque/Madrasah-Management-System), [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0) |
| হিসাব/Accounts | 130 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation) |
| ক্লাস-বিষয়/Class-Subject | 127 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati) |
| হিফজ/Hifz-Quran | 120 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati) |
| কর্মচারী/Staff-HR | 99 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation), [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0) |
| লাইব্রেরি/Library | 93 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation) |
| রুটিন/Routine | 83 | [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [WahidulHaque/Madrasah-Management-System](https://github.com/WahidulHaque/Madrasah-Management-System), [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0), [nuzmulhossainnahid/Madrasa-management](https://github.com/nuzmulhossainnahid/Madrasa-management) |
| অফলাইন/Offline-PWA | 80 | [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0), [quietbytehq/madrasa](https://github.com/quietbytehq/madrasa), [jemsi-442/madrasa](https://github.com/jemsi-442/madrasa), [ghifan08-star/madrasaqu-platform](https://github.com/ghifan08-star/madrasaqu-platform) |
| অভিভাবক পোর্টাল/Parent | 71 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0), [quietbytehq/madrasa](https://github.com/quietbytehq/madrasa) |
| ওয়েবসাইট/Website-CMS | 68 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [zaidkh03/Madrasati](https://github.com/zaidkh03/Madrasati) |
| হোস্টেল/Hostel | 58 | [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0), [quietbytehq/madrasa](https://github.com/quietbytehq/madrasa), [jemsi-442/madrasa](https://github.com/jemsi-442/madrasa), [ghifan08-star/madrasaqu-platform](https://github.com/ghifan08-star/madrasaqu-platform) |
| সার্টিফিকেট/Certificate | 50 | [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation), [WahidulHaque/Madrasah-Management-System](https://github.com/WahidulHaque/Madrasah-Management-System) |
| এতিম/Orphan-Stipend | 38 | [engineerafzalcse/Madrasha-Management-System](https://github.com/engineerafzalcse/Madrasha-Management-System), [kode412/Management-Madrasah](https://github.com/kode412/Management-Madrasah), [ciphercall/Madrasha-Management-System](https://github.com/ciphercall/Madrasha-Management-System), [WahidulHaque/Madrasah-Management-System](https://github.com/WahidulHaque/Madrasah-Management-System) |
| মাল্টি-টেন্যান্ট/SaaS | 29 | [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0), [ghifan08-star/madrasaqu-platform](https://github.com/ghifan08-star/madrasaqu-platform), [Ahmedfuzeel9969/madrasa-ems](https://github.com/Ahmedfuzeel9969/madrasa-ems) |
| কিতাব/Kitab-Qawmi | 28 | [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0), [mominul186265-creator/MadSol1](https://github.com/mominul186265-creator/MadSol1), [stl-sahadat/madrasha-management-app](https://github.com/stl-sahadat/madrasha-management-app), [emranmofficials/Mosque-Seba](https://github.com/emranmofficials/Mosque-Seba) |
| মসজিদ/Masjid | 26 | [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation), [OpenMasjid-Solutions/OpenMasjidStudents](https://github.com/OpenMasjid-Solutions/OpenMasjidStudents), [Mammu7969/madrasa-management-system](https://github.com/Mammu7969/madrasa-management-system), [emranmofficials/Mosque-Seba](https://github.com/emranmofficials/Mosque-Seba) |
| অনলাইন পেমেন্ট/Payment | 24 | [saifuldeveloper/Madrasa_management_system](https://github.com/saifuldeveloper/Madrasa_management_system), [naemulislam/rahimaaziz-foundation](https://github.com/naemulislam/rahimaaziz-foundation), [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0), [Ahmedfuzeel9969/madrasa-ems](https://github.com/Ahmedfuzeel9969/madrasa-ems) |
| পরিবহন/Transport | 19 | [WahidulHaque/Madrasah-Management-System](https://github.com/WahidulHaque/Madrasah-Management-System), [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0), [quietbytehq/madrasa](https://github.com/quietbytehq/madrasa), [jemsi-442/madrasa](https://github.com/jemsi-442/madrasa) |
| ID কার্ড/ID Card | 15 | [AhammadAnsar/Biddalok](https://github.com/AhammadAnsar/Biddalok), [solobd/Biddalok](https://github.com/solobd/Biddalok), [mehedi7159/LDSDM](https://github.com/mehedi7159/LDSDM), [stl-sahadat/madrasha-management-app](https://github.com/stl-sahadat/madrasha-management-app) |
| নূরানী/Noorani | 9 | [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0), [mominul186265-creator/MadSol1](https://github.com/mominul186265-creator/MadSol1), [labibfohayer/AMMS-project](https://github.com/labibfohayer/AMMS-project), [emranmofficials/Mosque-Seba](https://github.com/emranmofficials/Mosque-Seba) |
| স্বাস্থ্য/Health | 5 | [OpenMasjid-Solutions/OpenMasjidStudents](https://github.com/OpenMasjid-Solutions/OpenMasjidStudents), [imranbru99/orphanage-madrasa-management-system](https://github.com/imranbru99/orphanage-madrasa-management-system), [mosarafmondal0888-afk/dingel-hafizia](https://github.com/mosarafmondal0888-afk/dingel-hafizia), [mosarafmondal0888-afk/dingel-hafizia-madrasah](https://github.com/mosarafmondal0888-afk/dingel-hafizia-madrasah) |
| AI | 4 | [muwatta/madrasah-lms](https://github.com/muwatta/madrasah-lms), [Arabi0003/YHMS.APP](https://github.com/Arabi0003/YHMS.APP), [alamin284/madrasha-management-system](https://github.com/alamin284/madrasha-management-system), [Atekahussin/Madrasati-App-Enhancement-SWE](https://github.com/Atekahussin/Madrasati-App-Enhancement-SWE) |

### একটা সম্পূর্ণ সিস্টেম বানাতে মডিউল সাজেশন (সব ফিচার একত্র করে)
1. **ভর্তি ও শিক্ষার্থী:** অনলাইন ভর্তি ফরম, ভর্তি পরীক্ষা, শিক্ষার্থী প্রোফাইল, অভিভাবক/household, ভাইবোন লিংক, ID কার্ড (QR), TC/সনদ।
2. **বিভাগ:** নূরানী, হিফজ, কিতাব (কওমি জামাত), আলিয়া (ইবতেদায়ী/দাখিল/আলিম), স্কুল/কিন্ডারগার্টেন — এক সিস্টেমে মাল্টি-স্ট্রিম।
3. **হিফজ ট্র্যাকিং:** সবক/সবকী/আম্মোখতা, পারা/পৃষ্ঠা অগ্রগতি, তাজউইদ ও ভুলের গ্রেডিং, অভিভাবককে রিপোর্ট।
4. **হাজিরা:** শিক্ষার্থী+শিক্ষক, QR/বায়োমেট্রিক/ফেস, অনুপস্থিতিতে SMS/WhatsApp।
5. **ফি ও হিসাব:** মাসিক বেতন, ভর্তি/পরীক্ষা ফি, বকেয়া, রসিদ/ভাউচার প্রিন্ট, ডাবল-এন্ট্রি লেজার, আয়-ব্যয়, দান/যাকাত/লিল্লাহ আলাদা ফান্ড, ব্যাংক/ক্যাশ, বিকাশ/নগদ/অনলাইন পেমেন্ট।
6. **পরীক্ষা ও ফলাফল:** প্রশ্নপত্র, অ্যাডমিট কার্ড, সিট প্ল্যান, নম্বর এন্ট্রি, মার্কশিট, ট্যাবুলেশন, মেধাক্রম, GPA, রিপোর্ট কার্ড PDF।
7. **রুটিন:** ক্লাস রুটিন, শিক্ষক রুটিন, পরীক্ষার রুটিন।
8. **শিক্ষক/কর্মচারী:** প্রোফাইল, বেতন/পে-রোল, ছুটি, হাজিরা।
9. **হোস্টেল/খাবার:** আবাসিক শিক্ষার্থী, রুম, মিল/খাবার হিসাব, এতিম/উপবৃত্তি।
10. **লাইব্রেরি, পরিবহন, স্বাস্থ্য রেকর্ড।**
11. **যোগাযোগ:** নোটিশ, SMS (বাংলা), WhatsApp, অভিভাবক পোর্টাল/অ্যাপ, পাবলিক ওয়েবসাইট CMS।
12. **প্ল্যাটফর্ম:** মাল্টি-টেন্যান্ট SaaS (অনেক মাদ্রাসা), অফলাইন-ফার্স্ট/PWA, মোবাইল অ্যাপ, RBAC রোল-পারমিশন, ব্যাকআপ/রিস্টোর, অডিট লগ, বাংলা/English/আরবি।

## ALIF EDU MANAGER-এর জন্য বিবেচনার ফিচার (পরামর্শ, ALIF-এর বর্তমান ফিচার সম্পর্কে দাবি নয়)

- হিফজ সবক/সবকী/আম্মোখতা ট্র্যাকিং ও অভিভাবক রিপোর্ট (naimsmahmud50, MdMiraz-dev Taleem ERP)
- যাকাত/লিল্লাহ/দান আলাদা ফান্ড হিসাব (imranbru99 orphanage)
- অফলাইন-ফার্স্ট + ডেস্কটপ/PWA (Biddalok, EduAngon)
- WhatsApp অটো মেসেজ (AMMS), বাংলা SMS ক্যারেক্টার হিসাব (naimsmahmud50)
- QR ID কার্ড + QR হাজিরা (NoorHub, MdMiraz-dev)
- ট্যাবুলেশন/মেধাক্রম/অ্যাডমিট/সিট প্ল্যান প্রিন্ট (Biddalok)
- household/ভাইবোন লিংক ও ফি ইনভয়েস (OpenMasjidStudents)
- মসজিদ+মাদ্রাসা একসাথে মডিউল (Mosque-Seba, MuhammedRifaz IIMS)

## ফিচার অনুযায়ী সেরা ৪০ রিপো

| রিপো | স্টার | ভাষা | আপডেট | ফাইল | ফিচার |
|---|---|---|---|---|---|
| [imranbru99/orphanage-madrasa-management-system](https://github.com/imranbru99/orphanage-madrasa-management-system) | 0 | PHP | 2026-12-10 | 212 | ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, কিতাব/Kitab-Qawmi, নূরানী/Noorani, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, ID কার্ড/ID Card, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, মাল্টি-টেন্যান্ট/SaaS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, স্বাস্থ্য/Health, এতিম/Orphan-Stipend, মসজিদ/Masjid, ব্যাকআপ/Backup-Security, অনলাইন পেমেন্ট/Payment |
| [Saif-Adil-Bro/QawmiERP-V2.0](https://github.com/Saif-Adil-Bro/QawmiERP-V2.0) | 0 | TypeScript | 2026-11-11 | 1570 | ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, কিতাব/Kitab-Qawmi, নূরানী/Noorani, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, মাল্টি-টেন্যান্ট/SaaS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, পরিবহন/Transport, ব্যাকআপ/Backup-Security, অনলাইন পেমেন্ট/Payment |
| [mehedi-it/eduangon](https://github.com/mehedi-it/eduangon) | 0 | TypeScript | 2026-11-29 | 140 | ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, কিতাব/Kitab-Qawmi, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, ID কার্ড/ID Card, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, পরিবহন/Transport, এতিম/Orphan-Stipend, মসজিদ/Masjid, ব্যাকআপ/Backup-Security |
| [sajidchowdhury/MadrashaOS](https://github.com/sajidchowdhury/MadrashaOS) | 0 | TypeScript | 2026-10-03 | 633 | ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, মাল্টি-টেন্যান্ট/SaaS, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, পরিবহন/Transport, এতিম/Orphan-Stipend, ব্যাকআপ/Backup-Security, অনলাইন পেমেন্ট/Payment |
| [naimsmahmud50-dotcom/Madrasha-Managemant-Softaware](https://github.com/naimsmahmud50-dotcom/Madrasha-Managemant-Softaware) | 2 | Dart | 2026-11-07 | 196 | ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, কিতাব/Kitab-Qawmi, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, সার্টিফিকেট/Certificate, মাল্টি-টেন্যান্ট/SaaS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, পরিবহন/Transport, এতিম/Orphan-Stipend, ব্যাকআপ/Backup-Security |
| [AhammadAnsar/Biddalok](https://github.com/AhammadAnsar/Biddalok) | ? | TypeScript | 2026-12 | 565 | ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, ID কার্ড/ID Card, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, এতিম/Orphan-Stipend, ব্যাকআপ/Backup-Security |
| [solobd/Biddalok](https://github.com/solobd/Biddalok) | 0 | TypeScript | 2026-12-25 | 548 | ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, ID কার্ড/ID Card, সার্টিফিকেট/Certificate, ওয়েবসাইট/Website-CMS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, এতিম/Orphan-Stipend, ব্যাকআপ/Backup-Security |
| [OpenMasjid-Solutions/OpenMasjidStudents](https://github.com/OpenMasjid-Solutions/OpenMasjidStudents) | 5 | TypeScript | 2026-10-28 | 447 | ভর্তি/Admission, শিক্ষার্থী/Students, শিক্ষক/Teachers, কর্মচারী/Staff-HR, হাজিরা/Attendance, ফি/Fees, হিসাব/Accounts, পরীক্ষা/Exam, ফলাফল/Results, রুটিন/Routine, হিফজ/Hifz-Quran, হোস্টেল/Hostel, লাইব্রেরি/Library, SMS/WhatsApp/Notice, অভিভাবক পোর্টাল/Parent, ওয়েবসাইট/Website-CMS, অফলাইন/Offline-PWA, রিপোর্ট/Reports, ক্লাস-বিষয়/Class-Subject, স্বাস্থ্য/Health, মসজিদ/Masjid, ব্যাকআপ/Backup-Security, অনলাইন পেমেন্ট/Payment |

## Design reference (user request 2026-12-26)
Design like Sabaq (ছবক, sabaaq.com) and Sahara IT (সাহারা আইটি, saharait.com) madrasa management systems: Bangla-first clean dashboard, left sidebar modules, big stat cards (total students/teachers/classes/fees), green Islamic theme, admission/attendance/fees/chanda/accounts/exams/hifz/SMS/ID card/certificate/parent-teacher app style, Bangla/English/Arabic, biometric/RFID attendance option, dues list with serial+class totals, boarding/hostel, payroll, reports. Original design inspired by, do not copy their code/assets/branding.
Free deploy only: Firebase Spark free plan, *.web.app subdomain, no paid hosting/domain.
