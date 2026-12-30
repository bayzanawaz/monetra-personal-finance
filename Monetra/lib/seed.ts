import { AppState, CategoriesMap } from './types';

export const DEFAULT_CATEGORIES: CategoriesMap = {
  expense: [
    { id: 'exp-1', name: 'Makanan', icon: 'restaurant', isDefault: true },
    { id: 'exp-2', name: 'Transport', icon: 'directions_car', isDefault: true },
    { id: 'exp-3', name: 'Belanja', icon: 'shopping_bag', isDefault: true },
    { id: 'exp-4', name: 'Tagihan', icon: 'receipt_long', isDefault: true },
    { id: 'exp-5', name: 'Hiburan', icon: 'movie', isDefault: true },
    { id: 'exp-6', name: 'Kesehatan', icon: 'medical_services', isDefault: true },
    { id: 'exp-7', name: 'Pendidikan', icon: 'school', isDefault: true },
    { id: 'exp-8', name: 'Lainnya', icon: 'more_horiz', isDefault: true },
  ],
  income: [
    { id: 'inc-1', name: 'Gaji', icon: 'work', isDefault: true },
    { id: 'inc-2', name: 'Freelance', icon: 'laptop_mac', isDefault: true },
    { id: 'inc-3', name: 'Bonus', icon: 'redeem', isDefault: true },
    { id: 'inc-4', name: 'Investasi', icon: 'trending_up', isDefault: true },
    { id: 'inc-5', name: 'Jualan', icon: 'storefront', isDefault: true },
    { id: 'inc-6', name: 'Lainnya', icon: 'more_horiz', isDefault: true },
  ],
};

export const INITIAL_STATE: AppState = {
  wallets: [],
  transactions: [],
  categories: DEFAULT_CATEGORIES,
  savingsTargets: [],
  savingsActivities: [],
  emergencyFund: {
    balance: 0,
    monthlyExpenseBase: 0,
    targetMonths: 6,
    activities: [],
  },
  profile: {
    name: 'Pengguna',
    photoDataUrl: null,
  },
  security: {
    bio: true,
    pin: true,
    pinCode: '123456',
  },
  lastBackupAt: 'Belum pernah dicadangkan',
  theme: 'light',
};
