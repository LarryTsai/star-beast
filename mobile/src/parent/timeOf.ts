const two = (n: number) => String(n).padStart(2, "0");

/** 例如 2026/12/14 16:05 */
export function timeOf(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** 備份檔名用，例如 2026-12-14 */
export const dayOf = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
