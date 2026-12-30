export type WalletType = 'bank' | 'ewallet' | 'cash';

export interface Wallet {
  id: string;
  name: string;
  shortName: string;
  type: WalletType;
  lastDigits: string;
  balance: number;
  tone: 'transfer' | 'savings' | 'income' | 'emergency';
  icon: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  categoryIcon: string;
  walletId: string;
  toWalletId?: string;
  date: string; // ISO YYYY-MM-DD
  time: string; // HH:mm
  note?: string;
}

export type CategoryGroup = 'expense' | 'income';

export interface Category {
  id: string;
  name: string;
  icon: string;
  isDefault: boolean;
}

export type CategoriesMap = Record<CategoryGroup, Category[]>;

export interface SavingsTarget {
  id: string;
  name: string;
  saved: number;
  target: number;
}

export interface SavingsActivity {
  id: string;
  targetId?: string;
  title: string;
  subtitle: string;
  amount: number;
  kind: 'deposit' | 'withdraw';
  date: string;
}

export interface EmergencyActivity {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  kind: 'add' | 'claim';
  date: string;
}

export interface EmergencyFund {
  balance: number;
  monthlyExpenseBase: number;
  targetMonths: number;
  activities: EmergencyActivity[];
}

export interface UserProfile {
  name: string;
  photoDataUrl: string | null;
}

export interface SecuritySettings {
  bio: boolean;
  pin: boolean;
  pinCode: string;
}

export interface AppState {
  wallets: Wallet[];
  transactions: Transaction[];
  categories: CategoriesMap;
  savingsTargets: SavingsTarget[];
  savingsActivities: SavingsActivity[];
  emergencyFund: EmergencyFund;
  profile: UserProfile;
  security: SecuritySettings;
  lastBackupAt: string;
  theme: 'light' | 'dark';
}
