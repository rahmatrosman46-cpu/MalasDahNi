const DB_NAME = 'malasdahni_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'receipt_images';

function openImageDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function saveLocalReceiptImage(
  receiptId: string,
  dataUrl: string
): Promise<void> {
  if (!dataUrl.startsWith('data:image/')) return;
  try {
    const db = await openImageDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, receiptId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB quota/private browsing errors
  }
}

export async function getLocalReceiptImage(
  receiptId: string
): Promise<string | null> {
  try {
    const db = await openImageDb();
    const result = await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(receiptId);
      req.onsuccess = () =>
        resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export async function deleteLocalReceiptImage(receiptId: string): Promise<void> {
  try {
    const db = await openImageDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(receiptId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function clearAllLocalReceiptImages(): Promise<void> {
  try {
    const db = await openImageDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function compressReceiptImage(
  sourceUrl: string,
  maxChars = 65000
): Promise<string> {
  if (!sourceUrl) return '';
  if (!sourceUrl.startsWith('data:image/')) {
    return sourceUrl.slice(0, maxChars);
  }
  if (sourceUrl.length <= maxChars) {
    return sourceUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const attempts: Array<{ maxDim: number; quality: number }> = [
        { maxDim: 820, quality: 0.68 },
        { maxDim: 680, quality: 0.56 },
        { maxDim: 560, quality: 0.46 },
        { maxDim: 440, quality: 0.38 },
        { maxDim: 340, quality: 0.32 },
      ];

      for (const { maxDim, quality } of attempts) {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || maxDim) * scale));
        const height = Math.max(1, Math.round((img.height || maxDim) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        if (compressed.length <= maxChars) {
          resolve(compressed);
          return;
        }
      }

      // Final ultra-compact fallback
      const canvas = document.createElement('canvas');
      canvas.width = 260;
      canvas.height = Math.max(
        1,
        Math.round((260 * (img.height || 1)) / (img.width || 1))
      );
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const smallest = canvas.toDataURL('image/jpeg', 0.28);
        if (smallest.length <= maxChars) {
          resolve(smallest);
          return;
        }
      }
      resolve('');
    };
    img.onerror = () => resolve('');
    img.src = sourceUrl;
  });
}
