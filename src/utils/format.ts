/**
 * Formats a number as Pakistani Rupees (PKR) with standard digit grouping.
 * Returns a string formatted like "PKR 1,500,000" or similar.
 */
export function formatPKR(val: number): string {
  if (val === undefined || val === null || isNaN(val)) return "PKR 0";
  return `PKR ${Math.round(val).toLocaleString("en-PK")}`;
}

/**
 * Returns a localized short form of PKR, e.g. "Rs. 15,000"
 */
export function formatRs(val: number): string {
  if (val === undefined || val === null || isNaN(val)) return "Rs. 0";
  return `Rs. ${Math.round(val).toLocaleString("en-PK")}`;
}
