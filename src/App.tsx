import React, { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MadrasaProvider, useMadrasaStore } from './store/useMadrasaStore';
import { LoginScreen } from './components/LoginScreen';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { AdmissionPage } from './pages/AdmissionPage';
import { StudentsPage } from './pages/StudentsPage';
import { TeachersPage } from './pages/TeachersPage';
import { AttendancePage } from './pages/AttendancePage';
import { FeesPage } from './pages/FeesPage';
import { AccountsPage } from './pages/AccountsPage';
import { ExamsPage } from './pages/ExamsPage';
import { HifzPage } from './pages/HifzPage';
import { HostelPage } from './pages/HostelPage';
import { LibraryPage } from './pages/LibraryPage';
import { RoutinePage } from './pages/RoutinePage';
import {
  TransportPage,
  HealthPage,
  NoticesPage,
  EventsPage,
  LessonsPage,
  QuestionsPage,
  InventoryPage,
  MosquePage,
  SavingsPage,
} from './pages/OperationsPages';
import {
  ParentPortalPage,
  TeacherPortalPage,
  CertificatesPage,
  PromotionPage,
  ReportsPage,
} from './pages/PortalsAndToolsPages';
import { SettingsPage } from './pages/SettingsPage';
import {
  AdmissionExamPage,
  StudentBookPage,
  BoardRegPage,
  SyllabusPage,
  AkhlaqPage,
  AlumniPage,
} from './pages/AcademicExtendedPages';
import {
  AccountingProPage,
  LoansPage,
  ProvidentFundPage,
  CoachingPage,
} from './pages/FinanceExtendedPages';
import {
  RegistersPage,
  PublicSitePage,
  OnlineDonationPage,
  HolidaysPage,
  ActivityLogPage,
} from './pages/RegistersAndPublicPages';
import type { RouteKey } from './types';

const AppContent: React.FC = () => {
  const { user, authReady } = useMadrasaStore();
  const [route, setRoute] = useState<RouteKey>('dashboard');

  // Direct parents or teachers to their role-appropriate home screen on initial login
  useEffect(() => {
    if (user?.role === 'parent') {
      setRoute('parent_portal');
    } else if (user?.role === 'teacher') {
      setRoute('teacher_portal');
    } else if (user?.role === 'accountant') {
      setRoute('accounts');
    } else if (user?.role === 'admin') {
      setRoute('dashboard');
    }
  }, [user?.id, user?.role]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F6F4]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-emerald-800 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600">নূরুল ইলম মাদ্রাসা ইআরপি লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  const renderPage = () => {
    switch (route) {
      case 'dashboard':
        return <DashboardPage onNavigate={setRoute} />;
      case 'departments':
        return <DepartmentsPage />;
      case 'admission':
        return <AdmissionPage />;
      case 'students':
        return <StudentsPage />;
      case 'teachers':
        return <TeachersPage />;
      case 'attendance':
        return <AttendancePage />;
      case 'fees':
        return <FeesPage />;
      case 'accounts':
        return <AccountsPage />;
      case 'exams':
        return <ExamsPage />;
      case 'routine':
        return <RoutinePage />;
      case 'hifz':
        return <HifzPage />;
      case 'hostel':
        return <HostelPage />;
      case 'library':
        return <LibraryPage />;
      case 'transport':
        return <TransportPage />;
      case 'health':
        return <HealthPage />;
      case 'notices':
        return <NoticesPage />;
      case 'parent_portal':
        return <ParentPortalPage />;
      case 'teacher_portal':
        return <TeacherPortalPage onNavigate={setRoute} />;
      case 'certificates':
        return <CertificatesPage />;
      case 'promotion':
        return <PromotionPage />;
      case 'events':
        return <EventsPage />;
      case 'lessons':
        return <LessonsPage />;
      case 'questions':
        return <QuestionsPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'mosque':
        return <MosquePage />;
      case 'savings':
        return <SavingsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'admission_exam':
        return <AdmissionExamPage />;
      case 'student_book':
        return <StudentBookPage />;
      case 'board_reg':
        return <BoardRegPage />;
      case 'syllabus':
        return <SyllabusPage />;
      case 'akhlaq':
        return <AkhlaqPage />;
      case 'alumni':
        return <AlumniPage />;
      case 'accounting_pro':
        return <AccountingProPage />;
      case 'loans':
        return <LoansPage />;
      case 'provident_fund':
        return <ProvidentFundPage />;
      case 'coaching':
        return <CoachingPage />;
      case 'registers':
        return <RegistersPage />;
      case 'public_site':
        return <PublicSitePage />;
      case 'donate':
        return <OnlineDonationPage />;
      case 'holidays':
        return <HolidaysPage />;
      case 'activity_log':
        return <ActivityLogPage />;
      default:
        return <DashboardPage onNavigate={setRoute} />;
    }
  };

  return (
    <Layout activeRoute={route} onNavigate={setRoute}>
      {renderPage()}
    </Layout>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <MadrasaProvider>
        <AppContent />
      </MadrasaProvider>
    </ErrorBoundary>
  );
}
