export interface BusinessProfile {
  id: string;
  uid: string;
  name: string;
  logo?: string;
  crNumber?: string;
  vatNumber?: string;
  address?: string;
  bankName?: string;
  accountNumber?: string;
  iban?: string;
  website?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface UserPreferences {
  uid: string;
  hiddenModules: string[];
  enabledFeatures: string[];
}

export interface Transaction {
  id: string;
  uid: string;
  type: 'IN' | 'OUT';
  category: string;
  amount: number;
  date: string;
  description: string;
  reference?: string; // Invoice number or receipt ref
}

export interface Staff {
  id: string;
  uid: string;
  name: string;
  position: string;
  salary: number;
  joiningDate: string;
  gratuityAccrued: number;
  documents: CompanyDocument[];
}

export interface CompanyDocument {
  id: string;
  uid: string;
  title: string;
  expiryDate: string;
  type: 'CR' | 'MUNICIPAL' | 'CHAMBER' | 'VISA' | 'OTHER';
  status: 'ACTIVE' | 'EXPIRING' | 'EXPIRED';
}

export interface Supplier {
  id: string;
  uid: string;
  name: string;
  balance: number;
  lastPaymentDate?: string;
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  totalIn: number;
  totalOut: number;
  netProfit: number;
}
