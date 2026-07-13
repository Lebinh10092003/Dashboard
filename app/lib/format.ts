/** Format a number with Vietnamese thousand separator (dots) */
export function formatNumber(value: number | undefined | null): string {
  return String(Math.round(value ?? 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Format a date/datetime string to Vietnamese locale */
export function formatDate(value?: string | null): string {
  if (!value) return "Chưa đồng bộ";
  return new Date(value).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

/** Get initials from a display name (last 2 words, first letter) */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(-2)
    .join("")
    .toUpperCase();
}

/** Return ISO date string (YYYY-MM-DD) for N days ago */
export function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

/** Return ISO date string (YYYY-MM-DD) for first day of current quarter */
export function startOfQuarter(): string {
  const now = new Date();
  const q = Math.floor(now.getMonth() / 3);
  return new Date(now.getFullYear(), q * 3, 1).toISOString().split("T")[0];
}
