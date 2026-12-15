/**
 * Format integer paise as Indian Rupees (e.g. 1500 -> "₹15.00" or "₹15").
 */
export function formatPaise(paise: number, showDecimals = false): string {
  const isNegative = paise < 0;
  const abs = Math.abs(paise);
  const rupees = abs / 100;
  const formatted = showDecimals || abs % 100 !== 0
    ? rupees.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : rupees.toLocaleString("en-IN", { maximumFractionDigits: 0 });
  return `${isNegative ? "-" : ""}₹${formatted}`;
}

export function rupeesToPaise(rupees: number | string): number {
  const num = typeof rupees === "string" ? parseFloat(rupees) : rupees;
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
}

/**
 * Convert between compatible inventory units.
 * Supported families:
 * - mass: g <-> kg
 * - volume: ml <-> l
 * - count: pcs
 */
export function convertUnit(qty: number, fromUnit: string, toUnit: string): number {
  const from = fromUnit.toLowerCase().trim();
  const to = toUnit.toLowerCase().trim();
  if (from === to) return qty;

  if (from === "kg" && to === "g") return qty * 1000;
  if (from === "g" && to === "kg") return qty / 1000;
  if (from === "l" && to === "ml") return qty * 1000;
  if (from === "ml" && to === "l") return qty / 1000;

  throw new Error(`Incompatible unit conversion: ${fromUnit} -> ${toUnit}`);
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
