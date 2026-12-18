import React, { createContext, useContext, useState } from 'react';

export type JobRole =
  | 'Super Admin'
  | 'Owner'
  | 'General Manager'
  | 'Operations Manager'
  | 'Accounts Manager'
  | 'Purchase Officer'
  | 'Storekeeper'
  | 'Receiver (GRN)'
  | 'Executive Chef'
  | 'Kitchen Captain'
  | 'Event Captain'
  | 'Cashier / Payer'
  | 'HR / Payroll'
  | 'Sales Executive'
  | 'Dispatch Lead'
  | 'Fleet Manager'
  | 'Auditor (Read Only)';

export type PermissionAction =
  | 'View'
  | 'Create'
  | 'Edit'
  | 'Approve'
  | 'Issue'
  | 'Receive'
  | 'Pay'
  | 'Cancel'
  | 'Export'
  | 'Reopen';

export type AppLanguage = 'en' | 'te' | 'hi';

export const ALL_17_ROLES: JobRole[] = [
  'Super Admin',
  'Owner',
  'General Manager',
  'Operations Manager',
  'Accounts Manager',
  'Purchase Officer',
  'Storekeeper',
  'Receiver (GRN)',
  'Executive Chef',
  'Kitchen Captain',
  'Event Captain',
  'Cashier / Payer',
  'HR / Payroll',
  'Sales Executive',
  'Dispatch Lead',
  'Fleet Manager',
  'Auditor (Read Only)',
];

export const ALL_10_ACTIONS: PermissionAction[] = [
  'View',
  'Create',
  'Edit',
  'Approve',
  'Issue',
  'Receive',
  'Pay',
  'Cancel',
  'Export',
  'Reopen',
];

const PRIVILEGED_FINANCE_ROLES: JobRole[] = [
  'Super Admin',
  'Owner',
  'General Manager',
  'Accounts Manager',
  'Auditor (Read Only)',
];

interface RbacContextType {
  currentRole: JobRole;
  setCurrentRole: (role: JobRole) => void;
  hideSensitiveFigures: boolean;
  setHideSensitiveFigures: (v: boolean) => void;
  segregationOfDuties: boolean;
  setSegregationOfDuties: (v: boolean) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  practiceMode: boolean;
  setPracticeMode: (v: boolean) => void;
  offlineMode: boolean;
  setOfflineMode: (v: boolean) => void;
  gstInclusive: boolean;
  setGstInclusive: (v: boolean) => void;
  canSeeSensitive: boolean;
  maskAmount: (amount: number | string) => string;
  canPerformAction: (action: PermissionAction) => boolean;
  t: (key: string) => string;
}

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    dashboard: 'Dashboard',
    targets: 'Targets',
    leads: 'Leads',
    customers: 'Customers',
    quotes: 'Quotes',
    inventory: 'Inventory',
    payroll: 'Payroll',
    attendance: 'Attendance',
    approvals: 'Approvals',
    reports: 'Reports',
    security: 'Security',
    practice_banner: 'Practice Mode Active — Changes are safe to test',
    offline_banner: 'Offline Mode — Changes queued for sync',
  },
  te: {
    dashboard: 'డ్యాష్‌బోర్డ్',
    targets: 'లక్ష్యాలు',
    leads: 'లీడ్స్',
    customers: 'కస్టమర్లు',
    quotes: 'కొటేషన్లు',
    inventory: 'ఇన్వెంటరీ',
    payroll: 'జీతాలు',
    attendance: 'హాజరు',
    approvals: 'ఆమోదాలు',
    reports: 'నివేదికలు',
    security: 'భద్రత',
    practice_banner: 'ప్రాక్టీస్ మోడ్ — మార్పులు సురక్షితంగా పరీక్షించవచ్చు',
    offline_banner: 'ఆఫ్‌లైన్ మోడ్ — సింక్ కోసం వేచి ఉంది',
  },
  hi: {
    dashboard: 'डैशबोर्ड',
    targets: 'लक्ष्य',
    leads: 'लीड्स',
    customers: 'ग्राहक',
    quotes: 'कोटेशन',
    inventory: 'इन्वेंटरी',
    payroll: 'वेतन',
    attendance: 'उपस्थिति',
    approvals: 'स्वीकृतियाँ',
    reports: 'रिपोर्ट्स',
    security: 'सुरक्षा',
    practice_banner: 'प्रैक्टिस मोड चालू — बदलाव सुरक्षित रूप से जांचें',
    offline_banner: 'ऑफ़लाइन मोड — सिंक के लिए कतार में',
  },
};

const RbacContext = createContext<RbacContextType | undefined>(undefined);

export function RbacProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<JobRole>('Super Admin');
  const [hideSensitiveFigures, setHideSensitiveFigures] = useState<boolean>(true);
  const [segregationOfDuties, setSegregationOfDuties] = useState<boolean>(true);
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [practiceMode, setPracticeMode] = useState<boolean>(false);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const [gstInclusive, setGstInclusive] = useState<boolean>(false);

  const canSeeSensitive =
    !hideSensitiveFigures || PRIVILEGED_FINANCE_ROLES.includes(currentRole);

  const maskAmount = (amount: number | string) => {
    if (!canSeeSensitive) return '₹ •••••';
    if (typeof amount === 'number') return `₹${amount.toLocaleString('en-IN')}`;
    return amount;
  };

  const canPerformAction = (action: PermissionAction): boolean => {
    if (currentRole === 'Super Admin' || currentRole === 'Owner') return true;
    if (currentRole === 'Auditor (Read Only)') return action === 'View' || action === 'Export';
    if (currentRole === 'Purchase Officer' && segregationOfDuties) {
      return !['Receive', 'Pay'].includes(action);
    }
    if (currentRole === 'Receiver (GRN)' && segregationOfDuties) {
      return !['Create', 'Pay', 'Approve'].includes(action) || action === 'Receive' || action === 'View';
    }
    if (currentRole === 'Cashier / Payer' && segregationOfDuties) {
      return ['View', 'Pay', 'Export'].includes(action);
    }
    return action !== 'Reopen';
  };

  const t = (key: string) => TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;

  return (
    <RbacContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        hideSensitiveFigures,
        setHideSensitiveFigures,
        segregationOfDuties,
        setSegregationOfDuties,
        language,
        setLanguage,
        practiceMode,
        setPracticeMode,
        offlineMode,
        setOfflineMode,
        gstInclusive,
        setGstInclusive,
        canSeeSensitive,
        maskAmount,
        canPerformAction,
        t,
      }}
    >
      {children}
    </RbacContext.Provider>
  );
}

export function useRbac() {
  const ctx = useContext(RbacContext);
  if (!ctx) throw new Error('useRbac must be used inside RbacProvider');
  return ctx;
}
