export interface OfflineProduct {
  id: string;
  name: string;
  productType: string;
  icon: string;
  unit: string;
  sellingPricePaise: number;
}

export interface OfflineSaleEvent {
  idempotencyKey: string;
  clientTimestamp: string;
  items: Array<{ productId: string; quantity: number }>;
  payments: Array<{ method: "CASH" | "UPI" | "UDHARI" | "OTHER"; amountPaise: number }>;
  customerId?: string | null;
  totalPaise: number;
  status: "PENDING" | "SYNCED" | "FAILED";
  errorMessage?: string;
}

const DB_NAME = "chai_crm_offline";
const DB_VERSION = 1;

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("products")) {
        db.createObjectStore("products", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("sales_queue")) {
        db.createObjectStore("sales_queue", { keyPath: "idempotencyKey" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function cacheOfflineProducts(products: OfflineProduct[]): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openOfflineDb();
  const tx = db.transaction("products", "readwrite");
  const store = tx.objectStore("products");
  store.clear();
  for (const p of products) {
    store.put(p);
  }
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineProducts(): Promise<OfflineProduct[]> {
  if (typeof indexedDB === "undefined") return [];
  const db = await openOfflineDb();
  const tx = db.transaction("products", "readonly");
  const req = tx.objectStore("products").getAll();
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result as OfflineProduct[]);
    req.onerror = () => reject(req.error);
  });
}

export async function enqueueOfflineSale(event: OfflineSaleEvent): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openOfflineDb();
  const tx = db.transaction("sales_queue", "readwrite");
  tx.objectStore("sales_queue").put(event);
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPendingOfflineSales(): Promise<OfflineSaleEvent[]> {
  if (typeof indexedDB === "undefined") return [];
  const db = await openOfflineDb();
  const tx = db.transaction("sales_queue", "readonly");
  const req = tx.objectStore("sales_queue").getAll();
  return new Promise((resolve, reject) => {
    req.onsuccess = () => {
      const all = (req.result as OfflineSaleEvent[]) ?? [];
      resolve(all.filter((e) => e.status !== "SYNCED"));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function updateOfflineSaleStatus(
  idempotencyKey: string,
  status: "PENDING" | "SYNCED" | "FAILED",
  errorMessage?: string
): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openOfflineDb();
  const tx = db.transaction("sales_queue", "readwrite");
  const store = tx.objectStore("sales_queue");
  const getReq = store.get(idempotencyKey);
  getReq.onsuccess = () => {
    const existing = getReq.result as OfflineSaleEvent | undefined;
    if (existing) {
      store.put({ ...existing, status, errorMessage });
    }
  };
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
