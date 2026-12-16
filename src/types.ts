export type ScreenId =
  | 'home'
  | 'records'
  | 'receipt-detail'
  | 'receipt-image'
  | 'scanner'
  | 'review-save'
  | 'analytics'
  | 'profile'
  | 'export'
  | 'budget'
  | 'warranties'
  | 'add-warranty';

export type ReceiptCategory =
  | 'Makanan'
  | 'Pengangkutan'
  | 'Barang Dapur'
  | 'Lain-lain';

export type WarrantyCategory =
  | 'Elektronik'
  | 'Perkakasan Rumah'
  | 'Gajet'
  | 'Lain-lain';

export type CurrencyCode = 'MYR' | 'SGD' | 'USD';

export interface ReceiptItem {
  name: string;
  price: number;
}

export interface ReceiptRecord {
  id: string;
  userId: string;
  merchant: string;
  amount: number;
  dateISO: string; // YYYY-MM-DD
  time: string;
  category: ReceiptCategory;
  paymentMethod: string;
  sst: number;
  notes: string;
  imageUrl: string;
  items: ReceiptItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WarrantyRecord {
  id: string;
  userId: string;
  productName: string;
  storeName: string;
  category: WarrantyCategory;
  purchaseDateISO: string;
  durationLabel: string;
  expiryDateISO: string;
  linkedReceiptId: string;
  autoReminder: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfileSettings {
  userId: string;
  displayName: string;
  email: string;
  currency: CurrencyCode;
  dailyReminder: boolean;
  cloudBackup: boolean;
  monthlyBudget: number;
  budgetMakanan: number;
  budgetPengangkutan: number;
  budgetBarangDapur: number;
  budgetLainLain: number;
  budgetAlert80: boolean;
  budgetAlertExceeded: boolean;
  warrantyAutoReminder: boolean;
}

export interface ScannedReceiptDraft {
  merchant: string;
  amount: number;
  dateISO: string;
  time: string;
  category: ReceiptCategory;
  paymentMethod: string;
  sst: number;
  notes: string;
  imageUrl: string;
  items: ReceiptItem[];
  aiScanned: boolean;
}
