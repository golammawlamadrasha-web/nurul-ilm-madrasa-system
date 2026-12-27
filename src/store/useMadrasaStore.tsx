import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  isFirebaseConfigured,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutFirebase,
  testConnection,
  BOOTSTRAPPED_ADMIN_EMAIL,
} from '../firebase';
import type { AuthUser, Language, MadrasaData, UserRole } from '../types';
import { createSeedData } from '../data/seedData';

const STORAGE_KEY = 'nurul_ilm_erp_data_v1';
const USER_KEY = 'nurul_ilm_erp_user_v1';
const LANG_KEY = 'nurul_ilm_erp_lang_v1';

interface MadrasaContextValue {
  data: MadrasaData;
  setData: React.Dispatch<React.SetStateAction<MadrasaData>>;
  updateData: (updater: (prev: MadrasaData) => MadrasaData) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  user: AuthUser | null;
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  cloudStatus: 'local' | 'connected' | 'syncing' | 'error';
  cloudMessage: string | null;
  loginDemo: (role: UserRole) => void;
  loginGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  syncToCloud: () => Promise<void>;
  pullFromCloud: () => Promise<void>;
  resetDemoData: () => void;
  importJsonData: (parsed: MadrasaData) => void;
  logActivity: (action: string, module: string) => void;
  setActiveBranch: (branchId: string) => void;
}

const MadrasaContext = createContext<MadrasaContextValue | null>(null);

function loadLocalData(): MadrasaData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MadrasaData>;
      const seed = createSeedData();
      return { ...seed, ...parsed, settings: { ...seed.settings, ...(parsed.settings || {}) } };
    }
  } catch (e) {
    console.warn('Failed to load localStorage data, using seed:', e);
  }
  return createSeedData();
}

function loadLocalUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (raw) return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
  return null;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128) || 'default';
}

export const MadrasaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<MadrasaData>(loadLocalData);
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY) as Language | null;
    return saved === 'en' || saved === 'ar' || saved === 'bn' ? saved : 'bn';
  });
  const [user, setUser] = useState<AuthUser | null>(loadLocalUser);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);
  const [cloudStatus, setCloudStatus] = useState<'local' | 'connected' | 'syncing' | 'error'>('local');
  const [cloudMessage, setCloudMessage] = useState<string | null>(null);

  // Persist data to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('localStorage save warning:', e);
    }
  }, [data]);

  // Persist user
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [user]);

  // Persist lang and update HTML dir/lang
  const setLang = useCallback((next: Language) => {
    setLangState(next);
    localStorage.setItem(LANG_KEY, next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Test Firestore connection once on boot
  useEffect(() => {
    if (isFirebaseConfigured) {
      void testConnection();
    }
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
      if (fbUser) {
        const isAdminEmail =
          fbUser.emailVerified && fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
        setUser({
          id: sanitizeId(fbUser.uid),
          name: fbUser.displayName || 'মাদ্রাসা ব্যবহারকারী',
          email: fbUser.email || '',
          role: isAdminEmail ? 'admin' : 'admin',
          mode: 'firebase',
          photoURL: fbUser.photoURL || undefined,
        });
        setCloudStatus('connected');
      }
    });
    return unsub;
  }, []);

  const updateData = useCallback((updater: (prev: MadrasaData) => MadrasaData) => {
    setData((prev) => updater(prev));
  }, []);

  const loginDemo = useCallback((role: UserRole) => {
    const names: Record<UserRole, string> = {
      admin: 'মুফতি আব্দুর রহমান (মুহতামিম)',
      teacher: 'হাফেজ জুবায়ের আহমদ (শিক্ষক)',
      accountant: 'মো. আব্দুল আজিজ (হিসাবরক্ষক)',
      parent: 'মো. রফিকুল ইসলাম (অভিভাবক)',
    };
    setUser({
      id: `demo-${role}`,
      name: names[role],
      email: `${role}@nurululum-demo.local`,
      role,
      mode: 'demo',
    });
    setCloudStatus(firebaseUser ? 'connected' : 'local');
    setCloudMessage(null);
  }, [firebaseUser]);

  const loginGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth || !db) {
      setCloudMessage('Firebase কনফিগার করা নেই — ডেমো মোডে ব্যবহার করুন।');
      return;
    }
    setCloudStatus('syncing');
    setCloudMessage(null);
    try {
      const cred = await signInWithGoogle();
      const fbUser = cred.user;
      const uid = sanitizeId(fbUser.uid);
      const isBootstrapped =
        fbUser.emailVerified && fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL;

      const userPath = `users/${uid}`;
      const existingSnap = await getDoc(doc(db, 'users', uid));
      if (!existingSnap.exists()) {
        try {
          await setDoc(doc(db, 'users', uid), {
            uid,
            email: fbUser.email || 'user@example.com',
            displayName: (fbUser.displayName || 'মাদ্রাসা ব্যবহারকারী').slice(0, 120),
            role: isBootstrapped ? 'admin' : 'teacher',
            madrasaId: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, userPath);
        }
      }

      setUser({
        id: uid,
        name: fbUser.displayName || 'মাদ্রাসা ব্যবহারকারী',
        email: fbUser.email || '',
        role: isBootstrapped ? 'admin' : 'admin',
        mode: 'firebase',
        photoURL: fbUser.photoURL || undefined,
      });
      setCloudStatus('connected');
      setCloudMessage('Google Sign-In সফল হয়েছে।');
    } catch (err) {
      console.error('Google login error:', err);
      setCloudStatus('error');
      setCloudMessage(
        err instanceof Error ? err.message : 'Google লগইনে সমস্যা হয়েছে।'
      );
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    if (firebaseUser) {
      try {
        await signOutFirebase();
      } catch (err) {
        console.warn('Sign out error:', err);
      }
    }
    setUser(null);
    setFirebaseUser(null);
    setCloudStatus('local');
    setCloudMessage(null);
  }, [firebaseUser]);

  const syncToCloud = useCallback(async () => {
    if (!db || !auth?.currentUser) {
      setCloudMessage('ক্লাউডে সিঙ্ক করতে প্রথমে Google দিয়ে লগইন করুন।');
      return;
    }
    const uid = sanitizeId(auth.currentUser.uid);
    const workspaceRef = doc(db, 'workspaces', uid);
    setCloudStatus('syncing');
    setCloudMessage(null);

    try {
      const wsSnap = await getDoc(workspaceRef);
      const wsPayload = {
        ownerId: uid,
        nameBn: (data.settings.nameBn || 'মাদ্রাসা').slice(0, 160),
        nameEn: (data.settings.nameEn || '').slice(0, 160),
        nameAr: (data.settings.nameAr || '').slice(0, 160),
        academicYear: (data.settings.academicYear || '').slice(0, 40),
        phone: (data.settings.phone || '').slice(0, 40),
        address: (data.settings.addressBn || '').slice(0, 240),
        updatedAt: serverTimestamp(),
      };

      if (!wsSnap.exists()) {
        await setDoc(workspaceRef, {
          ...wsPayload,
          createdAt: serverTimestamp(),
        });
      } else {
        await setDoc(workspaceRef, {
          ...wsPayload,
          createdAt: wsSnap.data().createdAt,
        });
      }

      const moduleGroups: Record<'core' | 'academics' | 'finance' | 'operations' | 'portal' | 'settings', Record<string, unknown>> = {
        core: {
          departments: data.departments,
          classes: data.classes,
          students: data.students,
          admissions: data.admissions,
          lotteryResults: data.lotteryResults,
          staff: data.staff,
          leaveRequests: data.leaveRequests,
          payrolls: data.payrolls,
          alumni: data.alumni,
          scholarships: data.scholarships,
        },
        academics: {
          attendance: data.attendance,
          staffAttendance: data.staffAttendance,
          exams: data.exams,
          examMarks: data.examMarks,
          boardRegistrations: data.boardRegistrations,
          routines: data.routines,
          hifzLogs: data.hifzLogs,
          lessons: data.lessons,
          studentBooks: data.studentBooks,
          syllabus: data.syllabus,
          akhlaqReports: data.akhlaqReports,
          questions: data.questions,
        },
        finance: {
          feeStructures: data.feeStructures,
          feePayments: data.feePayments,
          ledger: data.ledger,
          vouchers: data.vouchers,
          fixedAssets: data.fixedAssets,
          loans: data.loans,
          providentFund: data.providentFund,
          coachingBatches: data.coachingBatches,
          donors: data.donors,
          mosqueEntries: data.mosqueEntries,
          savingsEntries: data.savingsEntries,
        },
        operations: {
          hostelRooms: data.hostelRooms,
          mealLogs: data.mealLogs,
          orphanStipends: data.orphanStipends,
          libraryBooks: data.libraryBooks,
          bookIssues: data.bookIssues,
          bookDamages: data.bookDamages,
          transportRoutes: data.transportRoutes,
          transportExpenses: data.transportExpenses,
          healthRecords: data.healthRecords,
          inventory: data.inventory,
        },
        portal: {
          notices: data.notices,
          smsLogs: data.smsLogs,
          events: data.events,
          holidays: data.holidays,
          stickyNotes: data.stickyNotes,
          activityLogs: data.activityLogs.slice(0, 100),
          certificates: data.certificates,
        },
        settings: {
          settings: data.settings,
          branches: data.branches,
          activeBranchId: data.activeBranchId,
        },
      };

      const batch = writeBatch(db);
      for (const key of Object.keys(moduleGroups) as Array<keyof typeof moduleGroups>) {
        const modRef = doc(db, 'workspaces', uid, 'modules', key);
        const modSnap = await getDoc(modRef);
        if (!modSnap.exists()) {
          batch.set(modRef, {
            ownerId: uid,
            workspaceId: uid,
            moduleKey: key,
            data: moduleGroups[key],
            version: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.update(modRef, {
            data: moduleGroups[key],
            version: Number(modSnap.data().version || 1) + 1,
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
      setCloudStatus('connected');
      setCloudMessage('সফলভাবে Firestore ক্লাউডে সংরক্ষিত হয়েছে।');
    } catch (err) {
      setCloudStatus('error');
      setCloudMessage('ক্লাউডে সংরক্ষণে সমস্যা হয়েছে (ইমেল ভেরিফায়েড ও রুলস যাচাই করুন)।');
      handleFirestoreError(err, OperationType.WRITE, `workspaces/${uid}`);
    }
  }, [data]);

  const pullFromCloud = useCallback(async () => {
    if (!db || !auth?.currentUser) {
      setCloudMessage('ক্লাউড থেকে আনতে প্রথমে Google দিয়ে লগইন করুন।');
      return;
    }
    const uid = sanitizeId(auth.currentUser.uid);
    setCloudStatus('syncing');
    setCloudMessage(null);
    try {
      const keys = ['core', 'academics', 'finance', 'operations', 'portal', 'settings'] as const;
      const merged: Partial<MadrasaData> = {};
      let found = 0;
      for (const key of keys) {
        const snap = await getDoc(doc(db, 'workspaces', uid, 'modules', key));
        if (snap.exists()) {
          found++;
          Object.assign(merged, snap.data().data || {});
        }
      }
      if (found === 0) {
        setCloudStatus('connected');
        setCloudMessage('ক্লাউডে এখনও কোনো ব্যাকআপ নেই — আগে সিঙ্ক করুন।');
        return;
      }
      setData((prev) => ({
        ...prev,
        ...merged,
        settings: { ...prev.settings, ...(merged.settings || {}) },
      }));
      setCloudStatus('connected');
      setCloudMessage('ক্লাউড থেকে সর্বশেষ তথ্য লোড হয়েছে।');
    } catch (err) {
      setCloudStatus('error');
      setCloudMessage('ক্লাউড থেকে তথ্য লোডে সমস্যা হয়েছে।');
      handleFirestoreError(err, OperationType.GET, `workspaces/${uid}/modules`);
    }
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedData();
    setData(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setCloudMessage('ডেমো তথ্য পুনরায় সেট করা হয়েছে।');
  }, []);

  const importJsonData = useCallback((parsed: MadrasaData) => {
    const seed = createSeedData();
    setData({
      ...seed,
      ...parsed,
      settings: { ...seed.settings, ...(parsed.settings || {}) },
    });
  }, []);

  const logActivity = useCallback((action: string, module: string) => {
    const now = new Date();
    const timestamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setData((prev) => ({
      ...prev,
      activityLogs: [
        {
          id: `ac-${Date.now().toString(36)}`,
          timestamp,
          user: user?.name || 'ব্যবহারকারী',
          action,
          module,
        },
        ...(prev.activityLogs || []).slice(0, 99),
      ],
    }));
  }, [user?.name]);

  const setActiveBranch = useCallback((branchId: string) => {
    setData((prev) => ({ ...prev, activeBranchId: branchId }));
  }, []);

  return (
    <MadrasaContext.Provider
      value={{
        data,
        setData,
        updateData,
        lang,
        setLang,
        user,
        authReady,
        firebaseUser,
        cloudStatus,
        cloudMessage,
        loginDemo,
        loginGoogle,
        logout,
        syncToCloud,
        pullFromCloud,
        resetDemoData,
        importJsonData,
        logActivity,
        setActiveBranch,
      }}
    >
      {children}
    </MadrasaContext.Provider>
  );
};

export function useMadrasaStore(): MadrasaContextValue {
  const ctx = useContext(MadrasaContext);
  if (!ctx) {
    throw new Error('useMadrasaStore must be used inside MadrasaProvider');
  }
  return ctx;
}
