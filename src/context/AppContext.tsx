import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  ASSET_IMAGES,
  DEFAULT_PROFILE_SETTINGS,
  SEED_RECEIPTS,
  SEED_WARRANTIES,
} from '../data/seed';
import {
  ReceiptRecord,
  ScannedReceiptDraft,
  ScreenId,
  UserProfileSettings,
  WarrantyRecord,
} from '../types';
import { formatMonthYearMS, getLocalTodayISO } from '../utils/format';
import {
  clearAllLocalReceiptImages,
  compressReceiptImage,
  deleteLocalReceiptImage,
  saveLocalReceiptImage,
} from '../utils/image';

const LS_RECEIPTS = 'malasdahni_receipts_v1';
const LS_WARRANTIES = 'malasdahni_warranties_v1';
const LS_PROFILE = 'malasdahni_profile_v1';

interface NavigationOptions {
  receiptId?: string;
  savedBanner?: boolean;
  pickReceiptForWarranty?: boolean;
  fromWarrantyFlow?: boolean;
}

interface AppContextValue {
  screen: ScreenId;
  navigate: (next: ScreenId, options?: NavigationOptions) => void;
  goBack: (fallback?: ScreenId) => void;
  user: User | null;
  authReady: boolean;
  cloudSyncing: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  receipts: ReceiptRecord[];
  warranties: WarrantyRecord[];
  profile: UserProfileSettings;
  selectedReceipt: ReceiptRecord | null;
  selectedReceiptId: string;
  setSelectedReceiptId: (id: string) => void;
  receiptSavedBanner: boolean;
  dismissSavedBanner: () => void;
  scannedDraft: ScannedReceiptDraft;
  setScannedDraft: React.Dispatch<React.SetStateAction<ScannedReceiptDraft>>;
  warrantyPickerMode: boolean;
  setWarrantyPickerMode: (val: boolean) => void;
  linkedWarrantyReceiptId: string;
  setLinkedWarrantyReceiptId: (id: string) => void;
  warrantyReturnFlow: boolean;
  setWarrantyReturnFlow: (val: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  addReceipt: (draft: Omit<ReceiptRecord, 'id' | 'userId'>) => Promise<ReceiptRecord>;
  updateReceipt: (id: string, patch: Partial<ReceiptRecord>) => Promise<void>;
  deleteReceipt: (id: string) => Promise<void>;
  addWarranty: (draft: Omit<WarrantyRecord, 'id' | 'userId'>) => Promise<WarrantyRecord>;
  updateWarranty: (id: string, patch: Partial<WarrantyRecord>) => Promise<void>;
  deleteWarranty: (id: string) => Promise<void>;
  updateProfileSettings: (patch: Partial<UserProfileSettings>) => Promise<void>;
  resetUserCloudData: () => Promise<void>;
  currentMonthPrefix: string;
  currentMonthSpent: number;
  activeMonthPrefix: string;
  setSelectedMonthPrefix: (prefix: string | null) => void;
  availableMonths: string[];
  monthlySpent: number;
  allTimeSpent: number;
}

const DEFAULT_DRAFT: ScannedReceiptDraft = {
  merchant: 'Zus Coffee',
  amount: 12.9,
  dateISO: '2026-12-16',
  time: '10:42 PG',
  category: 'Makanan',
  paymentMethod: 'TNG eWallet',
  sst: 0,
  notes: 'Kopi pagi sebelum mesyuarat',
  imageUrl: ASSET_IMAGES.zusReceipt,
  items: [
    { name: 'Spanish Latte (Sejuk)', price: 10.9 },
    { name: 'Sirap Karamel Tambahan', price: 2.0 },
  ],
  aiScanned: true,
};

const AppContext = createContext<AppContextValue | null>(null);

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);

  const [receipts, setReceipts] = useState<ReceiptRecord[]>(() =>
    loadLocal(LS_RECEIPTS, SEED_RECEIPTS)
  );
  const [warranties, setWarranties] = useState<WarrantyRecord[]>(() =>
    loadLocal(LS_WARRANTIES, SEED_WARRANTIES)
  );
  const [profile, setProfile] = useState<UserProfileSettings>(() =>
    loadLocal(LS_PROFILE, DEFAULT_PROFILE_SETTINGS)
  );

  const [selectedReceiptId, setSelectedReceiptId] = useState<string>(
    SEED_RECEIPTS[0].id
  );
  const [receiptSavedBanner, setReceiptSavedBanner] = useState(false);
  const [scannedDraft, setScannedDraft] =
    useState<ScannedReceiptDraft>(DEFAULT_DRAFT);
  const [warrantyPickerMode, setWarrantyPickerMode] = useState(false);
  const [linkedWarrantyReceiptId, setLinkedWarrantyReceiptId] = useState('');
  const [warrantyReturnFlow, setWarrantyReturnFlow] = useState(false);
  const [selectedMonthPrefix, setSelectedMonthPrefix] = useState<string | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    if (!receiptSavedBanner) return;
    const t = setTimeout(() => setReceiptSavedBanner(false), 4500);
    return () => clearTimeout(t);
  }, [receiptSavedBanner]);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Persist local guest mode copies
  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LS_RECEIPTS, JSON.stringify(receipts));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [receipts, user]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LS_WARRANTIES, JSON.stringify(warranties));
      } catch {
        // ignore
      }
    }
  }, [warranties, user]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LS_PROFILE, JSON.stringify(profile));
      } catch {
        // ignore
      }
    }
  }, [profile, user]);

  // Ensure user's Firestore profile exists without injecting fake sample receipts
  const seedUserCloudIfNeeded = useCallback(async (fbUser: User) => {
    const uid = fbUser.uid;
    const settingsRef = doc(db, 'users', uid, 'profile', 'settings');
    try {
      const snap = await getDoc(settingsRef);
      const realName = (fbUser.displayName || fbUser.email?.split('@')[0] || 'Pengguna').slice(0, 80);
      const realEmail = (fbUser.email || 'user@email.com').slice(0, 120);

      if (!snap.exists()) {
        const initialProfile: UserProfileSettings & { updatedAt: unknown } = {
          ...DEFAULT_PROFILE_SETTINGS,
          userId: uid,
          displayName: realName,
          email: realEmail,
          cloudBackup: true,
          updatedAt: serverTimestamp(),
        };
        await setDoc(settingsRef, initialProfile);
        try {
          localStorage.setItem(`malasdahni_cleaned_seed_${uid}`, '1');
        } catch {
          // ignore
        }
        return;
      }

      // Clean up auto-seeded guest demo records from earlier logins if untouched
      let alreadyCleaned = false;
      try {
        alreadyCleaned = localStorage.getItem(`malasdahni_cleaned_seed_${uid}`) === '1';
      } catch {
        alreadyCleaned = false;
      }

      if (!alreadyCleaned) {
        const seedReceiptIds = new Set(SEED_RECEIPTS.map((r) => r.id));
        const seedWarrantyIds = new Set(SEED_WARRANTIES.map((w) => w.id));

        const [rcptSnap, warSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, 'users', uid, 'receipts'),
              where('userId', '==', uid),
              limit(50)
            )
          ),
          getDocs(
            query(
              collection(db, 'users', uid, 'warranties'),
              where('userId', '==', uid),
              limit(50)
            )
          ),
        ]);

        const allReceiptsAreSeed =
          rcptSnap.docs.length > 0 &&
          rcptSnap.docs.every((d) => seedReceiptIds.has(d.id));
        const allWarrantiesAreSeed =
          warSnap.docs.length > 0 &&
          warSnap.docs.every((d) => seedWarrantyIds.has(d.id));

        if (allReceiptsAreSeed || allWarrantiesAreSeed) {
          const batch = writeBatch(db);
          if (allReceiptsAreSeed) {
            rcptSnap.docs.forEach((d) => batch.delete(d.ref));
          }
          if (allWarrantiesAreSeed) {
            warSnap.docs.forEach((d) => batch.delete(d.ref));
          }
          await batch.commit();
        }

        const existingData = snap.data() as Partial<UserProfileSettings>;
        if (
          (existingData.displayName === DEFAULT_PROFILE_SETTINGS.displayName ||
            existingData.email === DEFAULT_PROFILE_SETTINGS.email) &&
          (fbUser.displayName || fbUser.email)
        ) {
          await updateDoc(settingsRef, {
            displayName: realName,
            email: realEmail,
            updatedAt: serverTimestamp(),
          });
        }

        try {
          localStorage.setItem(`malasdahni_cleaned_seed_${uid}`, '1');
        } catch {
          // ignore
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }
  }, []);

  // Firestore real-time subscriptions when signed in
  useEffect(() => {
    if (!authReady || !user) return;

    let cancelled = false;
    let unsubProfile = () => {};
    let unsubReceipts = () => {};
    let unsubWarranties = () => {};

    const startCloudSync = async () => {
      // Immediately clear guest demo records so signed-in view never shows stale guest data
      setReceipts([]);
      setWarranties([]);
      setProfile((prev) => ({
        ...prev,
        userId: user.uid,
        displayName:
          (user.displayName || user.email?.split('@')[0] || prev.displayName).slice(0, 80),
        email: (user.email || prev.email).slice(0, 120),
        cloudBackup: true,
      }));
      setCloudSyncing(true);
      try {
        await seedUserCloudIfNeeded(user);
      } finally {
        if (!cancelled) setCloudSyncing(false);
      }

      if (cancelled) return;

      const uid = user.uid;
      const profileRef = doc(db, 'users', uid, 'profile', 'settings');
      unsubProfile = onSnapshot(
        profileRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as UserProfileSettings;
            setProfile(data);
          }
        },
        (error) => {
          handleFirestoreError(
            error,
            OperationType.GET,
            `users/${uid}/profile/settings`
          );
        }
      );

      const receiptsQuery = query(
        collection(db, 'users', uid, 'receipts'),
        where('userId', '==', uid),
        limit(250)
      );
      unsubReceipts = onSnapshot(
        receiptsQuery,
        (snap) => {
          const list = snap.docs
            .map((d) => d.data() as ReceiptRecord)
            .sort((a, b) => b.dateISO.localeCompare(a.dateISO));
          setReceipts(list);
        },
        (error) => {
          handleFirestoreError(
            error,
            OperationType.LIST,
            `users/${uid}/receipts`
          );
        }
      );

      const warrantiesQuery = query(
        collection(db, 'users', uid, 'warranties'),
        where('userId', '==', uid),
        limit(250)
      );
      unsubWarranties = onSnapshot(
        warrantiesQuery,
        (snap) => {
          const list = snap.docs
            .map((d) => d.data() as WarrantyRecord)
            .sort((a, b) => a.expiryDateISO.localeCompare(b.expiryDateISO));
          setWarranties(list);
        },
        (error) => {
          handleFirestoreError(
            error,
            OperationType.LIST,
            `users/${uid}/warranties`
          );
        }
      );
    };

    startCloudSync();

    return () => {
      cancelled = true;
      unsubProfile();
      unsubReceipts();
      unsubWarranties();
    };
  }, [authReady, user, seedUserCloudIfNeeded]);

  const navigate = useCallback(
    (next: ScreenId, options?: NavigationOptions) => {
      if (options?.receiptId) {
        setSelectedReceiptId(options.receiptId);
      }
      if (options?.savedBanner !== undefined) {
        setReceiptSavedBanner(options.savedBanner);
      } else if (next !== 'home') {
        setReceiptSavedBanner(false);
      }
      if (options?.pickReceiptForWarranty !== undefined) {
        setWarrantyPickerMode(options.pickReceiptForWarranty);
      } else if (next !== 'records') {
        setWarrantyPickerMode(false);
      }
      if (options?.fromWarrantyFlow !== undefined) {
        setWarrantyReturnFlow(options.fromWarrantyFlow);
      } else if (
        next !== 'scanner' &&
        next !== 'review-save' &&
        next !== 'add-warranty'
      ) {
        setWarrantyReturnFlow(false);
      }
      if (next !== screen) {
        setHistory((prev) => [...prev, screen]);
      }
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [screen]
  );

  const goBack = useCallback(
    (fallback: ScreenId = 'home') => {
      setWarrantyPickerMode(false);
      setHistory((prev) => {
        if (prev.length === 0) {
          setScreen(fallback);
          return prev;
        }
        const copy = [...prev];
        const last = copy.pop()!;
        setScreen(last);
        return copy;
      });
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(`Log masuk berjaya sebagai ${cred.user.displayName || cred.user.email}`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal log masuk Google.';
      showToast(msg);
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      setSelectedMonthPrefix(null);
      setReceipts(loadLocal(LS_RECEIPTS, SEED_RECEIPTS));
      setWarranties(loadLocal(LS_WARRANTIES, SEED_WARRANTIES));
      setProfile(loadLocal(LS_PROFILE, DEFAULT_PROFILE_SETTINGS));
      showToast('Anda telah log keluar');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal log keluar.');
    }
  }, [showToast]);

  const addReceipt = useCallback(
    async (draft: Omit<ReceiptRecord, 'id' | 'userId'>) => {
      const id = `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const uid = user?.uid || 'local-guest';

      let safeImageUrl = ASSET_IMAGES.zusReceipt;
      if (draft.imageUrl) {
        if (draft.imageUrl.startsWith('data:image/')) {
          await saveLocalReceiptImage(id, draft.imageUrl);
          const compressed = await compressReceiptImage(draft.imageUrl, 65000);
          safeImageUrl = compressed || ASSET_IMAGES.zusReceipt;
        } else {
          safeImageUrl = draft.imageUrl.slice(0, 65000);
        }
      }

      const sanitizedItems = (draft.items || []).slice(0, 50).map((item) => ({
        name: String(item.name || '').trim().slice(0, 100) || 'Item',
        price: Math.min(1000000, Math.max(0, Number(item.price) || 0)),
      }));

      const record: ReceiptRecord = {
        id,
        userId: uid,
        merchant: draft.merchant.trim().slice(0, 100) || 'Kedai',
        amount: Math.min(1000000, Math.max(0, Number(draft.amount) || 0)),
        dateISO: /^\d{4}-\d{2}-\d{2}$/.test(draft.dateISO)
          ? draft.dateISO
          : user
          ? getLocalTodayISO()
          : '2026-12-16',
        time: (draft.time || '12:00 PTG').slice(0, 20),
        category: draft.category,
        paymentMethod: (draft.paymentMethod || 'TNG eWallet').slice(0, 50),
        sst: Math.min(100000, Math.max(0, Number(draft.sst) || 0)),
        notes: (draft.notes || '').slice(0, 300),
        imageUrl: safeImageUrl,
        items: sanitizedItems,
      };

      if (user) {
        const path = `users/${user.uid}/receipts/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'receipts', id), {
            ...record,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      } else {
        setReceipts((prev) => [record, ...prev]);
      }

      setSelectedReceiptId(id);
      const currentPrefix = user ? getLocalTodayISO().slice(0, 7) : '2026-12';
      if (record.dateISO.slice(0, 7) !== currentPrefix) {
        showToast(
          `Resit disimpan ke ${formatMonthYearMS(record.dateISO)} (tidak dikira dalam bajet bulan ini)`
        );
      } else {
        const budget = Math.max(100, profile.monthlyBudget || 1000);
        const projectedSpent =
          receipts
            .filter((r) => r.dateISO.startsWith(currentPrefix))
            .reduce((sum, r) => sum + Number(r.amount || 0), 0) + record.amount;
        if (profile.budgetAlertExceeded && projectedSpent > budget) {
          showToast('Amaran: Perbelanjaan bulan ini telah melebihi bajet!');
        } else if (profile.budgetAlert80 && projectedSpent >= budget * 0.8) {
          showToast('Peringatan: Perbelanjaan bulan ini mencapai 80% bajet.');
        }
      }
      return record;
    },
    [user, showToast, profile.monthlyBudget, profile.budgetAlertExceeded, profile.budgetAlert80, receipts]
  );

  const updateReceipt = useCallback(
    async (id: string, patch: Partial<ReceiptRecord>) => {
      let nextImageUrl = patch.imageUrl;
      if (patch.imageUrl !== undefined) {
        if (patch.imageUrl.startsWith('data:image/')) {
          await saveLocalReceiptImage(id, patch.imageUrl);
          const compressed = await compressReceiptImage(patch.imageUrl, 65000);
          nextImageUrl = compressed || ASSET_IMAGES.zusReceipt;
        } else {
          nextImageUrl = patch.imageUrl.slice(0, 65000);
        }
      }

      if (user) {
        const path = `users/${user.uid}/receipts/${id}`;
        try {
          const payload: Record<string, unknown> = {
            updatedAt: serverTimestamp(),
          };
          if (patch.merchant !== undefined)
            payload.merchant = patch.merchant.trim().slice(0, 100) || 'Kedai';
          if (patch.amount !== undefined)
            payload.amount = Math.min(1000000, Math.max(0, Number(patch.amount) || 0));
          if (patch.dateISO !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(patch.dateISO))
            payload.dateISO = patch.dateISO;
          if (patch.time !== undefined) payload.time = patch.time.slice(0, 20);
          if (patch.category !== undefined) payload.category = patch.category;
          if (patch.paymentMethod !== undefined)
            payload.paymentMethod = patch.paymentMethod.slice(0, 50);
          if (patch.sst !== undefined)
            payload.sst = Math.min(100000, Math.max(0, Number(patch.sst) || 0));
          if (patch.notes !== undefined) payload.notes = patch.notes.slice(0, 300);
          if (nextImageUrl !== undefined) payload.imageUrl = nextImageUrl;
          if (patch.items !== undefined)
            payload.items = patch.items.slice(0, 50).map((item) => ({
              name: String(item.name || '').trim().slice(0, 100) || 'Item',
              price: Math.min(1000000, Math.max(0, Number(item.price) || 0)),
            }));

          await updateDoc(doc(db, 'users', user.uid, 'receipts', id), payload);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        setReceipts((prev) =>
          prev.map((r) =>
            r.id === id
              ? {
                  ...r,
                  ...patch,
                  ...(nextImageUrl !== undefined ? { imageUrl: nextImageUrl } : {}),
                }
              : r
          )
        );
      }
      const currentPrefix = user ? getLocalTodayISO().slice(0, 7) : '2026-12';
      if (
        patch.dateISO &&
        /^\d{4}-\d{2}-\d{2}$/.test(patch.dateISO) &&
        patch.dateISO.slice(0, 7) !== currentPrefix
      ) {
        showToast(
          `Rekod dikemas kini ke ${formatMonthYearMS(patch.dateISO)} (di luar bajet bulan ini)`
        );
      } else {
        showToast('Rekod resit dikemas kini');
      }
    },
    [user, showToast]
  );

  const deleteReceipt = useCallback(
    async (id: string) => {
      if (user) {
        const path = `users/${user.uid}/receipts/${id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'receipts', id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        setReceipts((prev) => prev.filter((r) => r.id !== id));
      }
      await deleteLocalReceiptImage(id);
      showToast('Rekod resit dipadam');
    },
    [user, showToast]
  );

  const addWarranty = useCallback(
    async (draft: Omit<WarrantyRecord, 'id' | 'userId'>) => {
      const id = `war-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const uid = user?.uid || 'local-guest';
      const fallbackDate = getLocalTodayISO();
      const safePurchaseISO = /^\d{4}-\d{2}-\d{2}$/.test(draft.purchaseDateISO)
        ? draft.purchaseDateISO
        : fallbackDate;
      const safeExpiryISO = /^\d{4}-\d{2}-\d{2}$/.test(draft.expiryDateISO)
        ? draft.expiryDateISO
        : fallbackDate;

      const record: WarrantyRecord = {
        id,
        userId: uid,
        productName: draft.productName.trim().slice(0, 120) || 'Produk Baharu',
        storeName: draft.storeName.trim().slice(0, 100) || 'Kedai',
        category: draft.category,
        purchaseDateISO: safePurchaseISO,
        durationLabel: draft.durationLabel.trim().slice(0, 30) || '1 Tahun',
        expiryDateISO: safeExpiryISO,
        linkedReceiptId: (draft.linkedReceiptId || '').slice(0, 64),
        autoReminder: Boolean(draft.autoReminder),
      };

      if (user) {
        const path = `users/${user.uid}/warranties/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'warranties', id), {
            ...record,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      } else {
        setWarranties((prev) => [record, ...prev]);
      }

      showToast('Waranti baharu berjaya disimpan!');
      return record;
    },
    [user, showToast]
  );

  const updateWarranty = useCallback(
    async (id: string, patch: Partial<WarrantyRecord>) => {
      if (user) {
        const path = `users/${user.uid}/warranties/${id}`;
        try {
          const payload: Record<string, unknown> = {
            updatedAt: serverTimestamp(),
          };
          if (patch.productName !== undefined)
            payload.productName = patch.productName.trim().slice(0, 120) || 'Produk Baharu';
          if (patch.storeName !== undefined)
            payload.storeName = patch.storeName.trim().slice(0, 100) || 'Kedai';
          if (patch.category !== undefined) payload.category = patch.category;
          if (
            patch.purchaseDateISO !== undefined &&
            /^\d{4}-\d{2}-\d{2}$/.test(patch.purchaseDateISO)
          )
            payload.purchaseDateISO = patch.purchaseDateISO;
          if (patch.durationLabel !== undefined)
            payload.durationLabel = patch.durationLabel.trim().slice(0, 30) || '1 Tahun';
          if (
            patch.expiryDateISO !== undefined &&
            /^\d{4}-\d{2}-\d{2}$/.test(patch.expiryDateISO)
          )
            payload.expiryDateISO = patch.expiryDateISO;
          if (patch.linkedReceiptId !== undefined)
            payload.linkedReceiptId = patch.linkedReceiptId.slice(0, 64);
          if (patch.autoReminder !== undefined)
            payload.autoReminder = Boolean(patch.autoReminder);

          await updateDoc(doc(db, 'users', user.uid, 'warranties', id), payload);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        setWarranties((prev) =>
          prev.map((w) => (w.id === id ? { ...w, ...patch } : w))
        );
      }
      showToast('Rekod waranti dikemas kini!');
    },
    [user, showToast]
  );

  const deleteWarranty = useCallback(
    async (id: string) => {
      if (user) {
        const path = `users/${user.uid}/warranties/${id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'warranties', id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        setWarranties((prev) => prev.filter((w) => w.id !== id));
      }
      showToast('Rekod waranti dipadam');
    },
    [user, showToast]
  );

  const updateProfileSettings = useCallback(
    async (patch: Partial<UserProfileSettings>) => {
      const merged: UserProfileSettings = {
        ...profile,
        ...patch,
        userId: user?.uid || profile.userId,
      };
      setProfile(merged);

      if (user) {
        const path = `users/${user.uid}/profile/settings`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'profile', 'settings'), {
            displayName: (merged.displayName || 'Pengguna').trim().slice(0, 80) || 'Pengguna',
            email: (merged.email || 'user@email.com').trim().slice(0, 120) || 'user@email.com',
            currency: merged.currency,
            dailyReminder: merged.dailyReminder,
            cloudBackup: merged.cloudBackup,
            monthlyBudget: Math.min(1000000, Math.max(0, Number(merged.monthlyBudget) || 1000)),
            budgetMakanan: Math.min(1000000, Math.max(0, Number(merged.budgetMakanan) || 0)),
            budgetPengangkutan: Math.min(1000000, Math.max(0, Number(merged.budgetPengangkutan) || 0)),
            budgetBarangDapur: Math.min(1000000, Math.max(0, Number(merged.budgetBarangDapur) || 0)),
            budgetLainLain: Math.min(1000000, Math.max(0, Number(merged.budgetLainLain) || 0)),
            budgetAlert80: merged.budgetAlert80,
            budgetAlertExceeded: merged.budgetAlertExceeded,
            warrantyAutoReminder: merged.warrantyAutoReminder,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [profile, user]
  );

  const resetUserCloudData = useCallback(async () => {
    if (!user) return;
    const uid = user.uid;
    try {
      const [rcptSnap, warSnap] = await Promise.all([
        getDocs(
          query(
            collection(db, 'users', uid, 'receipts'),
            where('userId', '==', uid),
            limit(250)
          )
        ),
        getDocs(
          query(
            collection(db, 'users', uid, 'warranties'),
            where('userId', '==', uid),
            limit(250)
          )
        ),
      ]);
      const batch = writeBatch(db);
      rcptSnap.docs.forEach((d) => batch.delete(d.ref));
      warSnap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      await clearAllLocalReceiptImages();
      setReceipts([]);
      setWarranties([]);
      showToast('Semua rekod akaun anda telah dikosongkan');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
    }
  }, [user, showToast]);

  const selectedReceipt = useMemo(
    () => receipts.find((r) => r.id === selectedReceiptId) || receipts[0] || null,
    [receipts, selectedReceiptId]
  );

  const currentMonthPrefix = useMemo(() => {
    if (!user) return '2026-12';
    return getLocalTodayISO().slice(0, 7);
  }, [user]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>([currentMonthPrefix]);
    for (const r of receipts) {
      if (/^\d{4}-\d{2}/.test(r.dateISO)) {
        set.add(r.dateISO.slice(0, 7));
      }
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [receipts, currentMonthPrefix]);

  const activeMonthPrefix = useMemo(() => {
    if (selectedMonthPrefix && availableMonths.includes(selectedMonthPrefix)) {
      return selectedMonthPrefix;
    }
    return currentMonthPrefix;
  }, [selectedMonthPrefix, availableMonths, currentMonthPrefix]);

  const currentMonthSpent = useMemo(() => {
    return receipts
      .filter((r) => r.dateISO.startsWith(currentMonthPrefix))
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  }, [receipts, currentMonthPrefix]);

  const monthlySpent = useMemo(() => {
    return receipts
      .filter((r) => r.dateISO.startsWith(activeMonthPrefix))
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  }, [receipts, activeMonthPrefix]);

  const allTimeSpent = useMemo(() => {
    return receipts.reduce((sum, r) => sum + Number(r.amount || 0), 0);
  }, [receipts]);

  const value: AppContextValue = {
    screen,
    navigate,
    goBack,
    user,
    authReady,
    cloudSyncing,
    signInWithGoogle,
    signOutUser,
    receipts,
    warranties,
    profile,
    selectedReceipt,
    selectedReceiptId,
    setSelectedReceiptId,
    receiptSavedBanner,
    dismissSavedBanner: () => setReceiptSavedBanner(false),
    scannedDraft,
    setScannedDraft,
    warrantyPickerMode,
    setWarrantyPickerMode,
    linkedWarrantyReceiptId,
    setLinkedWarrantyReceiptId,
    warrantyReturnFlow,
    setWarrantyReturnFlow,
    toastMessage,
    showToast,
    addReceipt,
    updateReceipt,
    deleteReceipt,
    addWarranty,
    updateWarranty,
    deleteWarranty,
    updateProfileSettings,
    resetUserCloudData,
    currentMonthPrefix,
    currentMonthSpent,
    activeMonthPrefix,
    setSelectedMonthPrefix,
    availableMonths,
    monthlySpent,
    allTimeSpent,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
