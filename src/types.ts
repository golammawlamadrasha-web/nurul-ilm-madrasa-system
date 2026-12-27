export type Language = 'bn' | 'en' | 'ar';
export type UserRole = 'admin' | 'teacher' | 'accountant' | 'parent';

export type RouteKey =
  | 'dashboard'
  | 'departments'
  | 'admission'
  | 'students'
  | 'teachers'
  | 'attendance'
  | 'fees'
  | 'accounts'
  | 'exams'
  | 'routine'
  | 'hifz'
  | 'hostel'
  | 'library'
  | 'transport'
  | 'health'
  | 'notices'
  | 'parent_portal'
  | 'teacher_portal'
  | 'certificates'
  | 'promotion'
  | 'events'
  | 'lessons'
  | 'questions'
  | 'inventory'
  | 'mosque'
  | 'savings'
  | 'reports'
  | 'settings'
  | 'admission_exam'
  | 'student_book'
  | 'board_reg'
  | 'registers'
  | 'accounting_pro'
  | 'loans'
  | 'provident_fund'
  | 'coaching'
  | 'public_site'
  | 'activity_log'
  | 'holidays'
  | 'syllabus'
  | 'akhlaq'
  | 'alumni'
  | 'donate';

export type DepartmentId = 'nurani' | 'hifz' | 'kitab' | 'alia';
export type FundType = 'general' | 'zakat' | 'lillah' | 'orphan' | 'mosque';
export type StudentType = 'residential' | 'non_residential';
export type StudentCategory = 'general' | 'orphan' | 'poor';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  mode: 'demo' | 'firebase';
  photoURL?: string;
}

export interface InstitutionSettings {
  nameBn: string;
  nameEn: string;
  nameAr: string;
  established: string;
  addressBn: string;
  addressEn: string;
  phone: string;
  email: string;
  muhtamimName: string;
  academicYear: string;
  hijriYear: string;
  currency: string;
  eiinOrRegNo: string;
  smsSenderId: string;
  autoAbsentSms: boolean;
}

export interface Department {
  id: DepartmentId;
  nameBn: string;
  nameEn: string;
  nameAr: string;
  headTeacher: string;
  description: string;
}

export interface ClassItem {
  id: string;
  departmentId: DepartmentId;
  nameBn: string;
  nameEn: string;
  section: string;
  shift: 'morning' | 'day' | 'residential';
  monthlyFee: number;
  mealFee: number;
  subjects: string[];
  classTeacherId?: string;
}

export interface Student {
  id: string;
  roll: string;
  regNo: string;
  nameBn: string;
  nameEn: string;
  fatherName: string;
  motherName: string;
  guardianName: string;
  guardianPhone: string;
  guardianRelation: string;
  dob: string;
  bloodGroup: string;
  address: string;
  departmentId: DepartmentId;
  classId: string;
  studentType: StudentType;
  category: StudentCategory;
  monthlyFee: number;
  mealFee: number;
  hostelRoomId?: string;
  transportRouteId?: string;
  admissionDate: string;
  status: 'active' | 'alumni' | 'left';
  siblingGroup?: string;
  monthlyDue: number;
  notes?: string;
}

export interface AdmissionRecord {
  id: string;
  formNo: string;
  studentNameBn: string;
  studentNameEn: string;
  fatherName: string;
  guardianPhone: string;
  address: string;
  departmentId: DepartmentId;
  classId: string;
  studentType: StudentType;
  category: StudentCategory;
  admissionFee: number;
  paidAmount: number;
  status: 'pending' | 'approved' | 'admitted';
  date: string;
  examScore?: number;
  studentId?: string;
}

export interface Staff {
  id: string;
  empId: string;
  nameBn: string;
  nameEn: string;
  designation: string;
  departmentId: DepartmentId | 'admin';
  phone: string;
  email: string;
  qualification: string;
  joinDate: string;
  basicSalary: number;
  allowance: number;
  status: 'active' | 'on_leave';
  assignedClasses: string[];
}

export interface LeaveRequest {
  id: string;
  staffId: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface PayrollRecord {
  id: string;
  staffId: string;
  month: string;
  basic: number;
  allowance: number;
  deduction: number;
  netPay: number;
  status: 'paid' | 'pending';
  paidDate?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  studentId: string;
  classId: string;
  status: AttendanceStatus;
  method: 'manual' | 'qr' | 'rfid' | 'biometric';
  time?: string;
}

export interface StaffAttendanceRecord {
  id: string;
  date: string;
  staffId: string;
  status: AttendanceStatus;
}

export interface FeeStructure {
  id: string;
  classId: string;
  tuitionFee: number;
  mealFee: number;
  admissionFee: number;
  examFee: number;
  hostelFee: number;
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  date: string;
  studentId: string;
  month: string;
  feeType: 'tuition' | 'meal' | 'admission' | 'exam' | 'chanda' | 'other';
  amount: number;
  discount: number;
  lateFine?: number;
  fund: FundType;
  paymentMethod: 'cash' | 'bkash' | 'nagad' | 'bank';
  collectedBy: string;
  note?: string;
}

export interface LedgerEntry {
  id: string;
  voucherNo: string;
  date: string;
  type: 'income' | 'expense';
  fund: FundType;
  category: string;
  description: string;
  amount: number;
  paymentMethod: 'cash' | 'bkash' | 'nagad' | 'bank';
  donorName?: string;
}

export interface Donor {
  id: string;
  name: string;
  phone: string;
  address: string;
  fundPreference: FundType;
  totalDonated: number;
  lastDonationDate: string;
  monthlyCommitment: number;
}

export interface Exam {
  id: string;
  nameBn: string;
  nameEn: string;
  departmentId: DepartmentId | 'all';
  term: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'ongoing' | 'published';
}

export interface ExamMark {
  id: string;
  examId: string;
  studentId: string;
  classId: string;
  subject: string;
  marks: number;
  fullMarks: number;
}

export interface RoutineSlot {
  id: string;
  day: 'sat' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu';
  period: number;
  timeRange: string;
  classId: string;
  subject: string;
  teacherId: string;
  room: string;
}

export interface HifzLog {
  id: string;
  date: string;
  studentId: string;
  para: number;
  page: number;
  sabak: string;
  saatSabak: string;
  ammokhta: string;
  mistakes: number;
  tajweedGrade: 'মুমতায' | 'জায়্যিদ জিদ্দান' | 'জায়্যিদ' | 'মাকবুল' | 'পুনরাবৃত্তি';
  teacherId: string;
  remarks: string;
}

export interface HostelRoom {
  id: string;
  building: string;
  roomNo: string;
  capacity: number;
  warden: string;
  floor: string;
}

export interface MealLog {
  id: string;
  date: string;
  breakfastCount: number;
  lunchCount: number;
  dinnerCount: number;
  menuNote: string;
  cost: number;
}

export interface OrphanStipend {
  id: string;
  studentId: string;
  month: string;
  amount: number;
  sponsorName: string;
  status: 'paid' | 'pending';
  date: string;
}

export interface LibraryBook {
  id: string;
  code: string;
  title: string;
  author: string;
  category: string;
  shelf: string;
  totalCopies: number;
  availableCopies: number;
}

export interface BookIssue {
  id: string;
  bookId: string;
  borrowerName: string;
  borrowerType: 'student' | 'teacher';
  borrowerId: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'issued' | 'returned';
}

export interface TransportRoute {
  id: string;
  routeName: string;
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  monthlyFare: number;
  stops: string;
  studentCount: number;
  liveTrackingUrl?: string;
}

export interface HealthRecord {
  id: string;
  date: string;
  studentId: string;
  complaint: string;
  treatment: string;
  doctorName: string;
  followUpDate?: string;
  status: 'recovered' | 'under_care';
}

export interface Notice {
  id: string;
  date: string;
  title: string;
  body: string;
  audience: 'all' | 'teachers' | 'parents' | 'students';
  pinned: boolean;
}

export interface SmsLog {
  id: string;
  date: string;
  recipient: string;
  phone: string;
  channel: 'sms' | 'whatsapp';
  message: string;
  status: 'sent' | 'queued';
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  type: 'academic' | 'religious' | 'exam' | 'holiday';
  location: string;
  description: string;
}

export interface LessonEvaluation {
  id: string;
  date: string;
  classId: string;
  subject: string;
  teacherId: string;
  topic: string;
  homework: string;
  rating: number;
}

export interface QuestionItem {
  id: string;
  departmentId: DepartmentId;
  classId: string;
  subject: string;
  type: 'mcq' | 'written' | 'arabic' | 'oral';
  question: string;
  marks: number;
  options?: string[];
  answer?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'furniture' | 'books' | 'kitchen' | 'electronics' | 'stationery';
  quantity: number;
  unit: string;
  unitPrice: number;
  condition: 'good' | 'fair' | 'repair';
  lastUpdated: string;
}

export interface MosqueEntry {
  id: string;
  date: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
}

export interface SavingsEntry {
  id: string;
  date: string;
  studentId: string;
  type: 'deposit' | 'withdraw';
  amount: number;
  note: string;
}

export interface IssuedCertificate {
  id: string;
  serialNo: string;
  date: string;
  studentId: string;
  type: 'tc' | 'character' | 'study' | 'hifz';
  remarks: string;
}

export interface Branch {
  id: string;
  nameBn: string;
  nameEn: string;
  address: string;
  phone: string;
  studentsCount: number;
  teachersCount: number;
  monthlyIncome: number;
  monthlyExpense: number;
  dues: number;
}

export interface AdmissionLotteryResult {
  id: string;
  admissionId: string;
  studentNameBn: string;
  category: StudentCategory;
  classId: string;
  rank: number;
  status: 'selected' | 'waiting';
  drawnAt: string;
}

export interface StudentBookEntry {
  id: string;
  date: string;
  studentId: string;
  subject: string;
  classwork: string;
  homework: string;
  behaviour: 'উত্তম' | 'ভালো' | 'সাধারণ' | 'সতর্কতা';
  progressNote: string;
  parentAck: boolean;
}

export interface BoardRegistration {
  id: string;
  examBoard: string;
  markaz: string;
  studentId: string;
  nameAr: string;
  nameEn: string;
  regNo: string;
  fee: number;
  paid: boolean;
  date: string;
}

export interface VoucherEntry {
  id: string;
  voucherNo: string;
  date: string;
  voucherType: 'debit' | 'credit' | 'journal';
  accountHead: string;
  description: string;
  amount: number;
  fund: FundType;
  approvedBy: string;
}

export interface FixedAsset {
  id: string;
  name: string;
  category: string;
  purchaseDate: string;
  purchaseValue: number;
  depreciationRate: number;
  location: string;
}

export interface LoanRecord {
  id: string;
  date: string;
  personName: string;
  phone: string;
  direction: 'taken' | 'given';
  txnType: 'receive' | 'repay';
  amount: number;
  note: string;
}

export interface ProvidentFundEntry {
  id: string;
  staffId: string;
  month: string;
  staffContribution: number;
  madrasaContribution: number;
  type: 'contribution' | 'withdrawal';
  note: string;
}

export interface CoachingBatch {
  id: string;
  batchName: string;
  teacherId: string;
  studentCount: number;
  feePerStudent: number;
  teacherSharePct: number;
  month: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
}

export interface StickyNote {
  id: string;
  title: string;
  dueDate: string;
  done: boolean;
  priority: 'high' | 'normal';
}

export interface HolidayItem {
  id: string;
  date: string;
  title: string;
  type: 'islamic' | 'national' | 'madrasa';
}

export interface SyllabusItem {
  id: string;
  classId: string;
  subject: string;
  chapter: string;
  targetDate: string;
  progress: number;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface AkhlaqReport {
  id: string;
  date: string;
  studentId: string;
  prayerScore: number;
  adabScore: number;
  cleanlinessScore: number;
  honestyScore: number;
  obedienceScore: number;
  remarks: string;
}

export interface AlumniRecord {
  id: string;
  nameBn: string;
  fatherName: string;
  departmentId: DepartmentId;
  graduationYear: string;
  phone: string;
  currentRole: string;
  address: string;
}

export interface ScholarshipRecord {
  id: string;
  studentId: string;
  type: 'orphan_full' | 'poor_half' | 'merit';
  discountAmount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

export interface BookDamageLog {
  id: string;
  bookId: string;
  date: string;
  issueType: 'lost' | 'damaged';
  quantity: number;
  note: string;
}

export interface TransportExpense {
  id: string;
  routeId: string;
  date: string;
  category: 'fuel' | 'repair' | 'toll' | 'salary';
  description: string;
  amount: number;
}

export interface MadrasaData {
  settings: InstitutionSettings;
  departments: Department[];
  classes: ClassItem[];
  students: Student[];
  admissions: AdmissionRecord[];
  staff: Staff[];
  leaveRequests: LeaveRequest[];
  payrolls: PayrollRecord[];
  attendance: AttendanceRecord[];
  staffAttendance: StaffAttendanceRecord[];
  feeStructures: FeeStructure[];
  feePayments: FeePayment[];
  ledger: LedgerEntry[];
  donors: Donor[];
  exams: Exam[];
  examMarks: ExamMark[];
  routines: RoutineSlot[];
  hifzLogs: HifzLog[];
  hostelRooms: HostelRoom[];
  mealLogs: MealLog[];
  orphanStipends: OrphanStipend[];
  libraryBooks: LibraryBook[];
  bookIssues: BookIssue[];
  transportRoutes: TransportRoute[];
  healthRecords: HealthRecord[];
  notices: Notice[];
  smsLogs: SmsLog[];
  events: EventItem[];
  lessons: LessonEvaluation[];
  questions: QuestionItem[];
  inventory: InventoryItem[];
  mosqueEntries: MosqueEntry[];
  savingsEntries: SavingsEntry[];
  certificates: IssuedCertificate[];
  // Extended modules
  branches: Branch[];
  activeBranchId: string;
  lotteryResults: AdmissionLotteryResult[];
  studentBooks: StudentBookEntry[];
  boardRegistrations: BoardRegistration[];
  vouchers: VoucherEntry[];
  fixedAssets: FixedAsset[];
  loans: LoanRecord[];
  providentFund: ProvidentFundEntry[];
  coachingBatches: CoachingBatch[];
  activityLogs: ActivityLog[];
  stickyNotes: StickyNote[];
  holidays: HolidayItem[];
  syllabus: SyllabusItem[];
  akhlaqReports: AkhlaqReport[];
  alumni: AlumniRecord[];
  scholarships: ScholarshipRecord[];
  bookDamages: BookDamageLog[];
  transportExpenses: TransportExpense[];
}
