"use client";

/**
 * Parse standard .vcf (vCard) files exported from Android/iOS Contacts apps.
 */
export function parseVcfContacts(vcfText: string): Array<{ name: string; phone: string }> {
  const cards = vcfText.split(/END:VCARD/i);
  const results: Array<{ name: string; phone: string }> = [];

  for (const card of cards) {
    const fnMatch = card.match(/^FN(?:;[^:]*)?:(.+)$/im);
    const nMatch = card.match(/^N(?:;[^:]*)?:([^;\r\n]*);?([^;\r\n]*)/im);
    const telMatches = [...card.matchAll(/^TEL(?:;[^:]*)?:(.+)$/gim)];

    const rawName =
      fnMatch?.[1]?.trim() ||
      [nMatch?.[2]?.trim(), nMatch?.[1]?.trim()].filter(Boolean).join(" ").trim();

    if (!rawName || telMatches.length === 0) continue;

    for (const m of telMatches) {
      const phone = m[1].trim();
      if (phone) {
        results.push({ name: rawName, phone });
        break; // one primary number per contact card
      }
    }
  }
  return results;
}

type DirectoryHandle = {
  getDirectoryHandle: (name: string, opts?: { create?: boolean }) => Promise<DirectoryHandle>;
  getFileHandle: (name: string, opts?: { create?: boolean }) => Promise<{
    createWritable: () => Promise<{ write: (data: string) => Promise<void>; close: () => Promise<void> }>;
  }>;
  queryPermission?: (opts: { mode: "readwrite" }) => Promise<string>;
};

let cachedRootHandle: DirectoryHandle | null = null;

export function isLocalFolderSupported(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

export async function pickUdhariBackupFolder(): Promise<boolean> {
  if (!isLocalFolderSupported()) return false;
  try {
    const picker = (window as unknown as { showDirectoryPicker: (o?: { mode?: string }) => Promise<DirectoryHandle> })
      .showDirectoryPicker;
    cachedRootHandle = await picker({ mode: "readwrite" });
    return true;
  } catch {
    return false;
  }
}

/**
 * Best-effort sync of /Udhari/<Vendor_Name>/Customers/<Name>_<Phone>.txt
 * Never throws or blocks database persistence.
 */
export async function syncCustomerTxtToLocalFolder(params: {
  vendorName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
}): Promise<boolean> {
  if (!cachedRootHandle) return false;
  try {
    const perm = await cachedRootHandle.queryPermission?.({ mode: "readwrite" });
    if (perm && perm !== "granted") return false;

    const res = await fetch(`/api/udhari/chat/${params.customerId}/export`);
    if (!res.ok) return false;
    const txt = await res.text();

    const safeVendor = params.vendorName.replace(/[^a-zA-Z0-9_-]/g, "_");
    const safeCust = params.customerName.replace(/[^a-zA-Z0-9_-]/g, "_");
    const safePhone = params.customerPhone.replace(/[^0-9]/g, "");

    const udhariDir = await cachedRootHandle.getDirectoryHandle("Udhari", { create: true });
    const vendorDir = await udhariDir.getDirectoryHandle(safeVendor, { create: true });
    const customersDir = await vendorDir.getDirectoryHandle("Customers", { create: true });
    const fileHandle = await customersDir.getFileHandle(`${safeCust}_${safePhone}.txt`, {
      create: true,
    });
    const writable = await fileHandle.createWritable();
    await writable.write(txt);
    await writable.close();
    return true;
  } catch {
    return false;
  }
}
