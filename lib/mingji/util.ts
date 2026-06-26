// 明济 · 纯工具函数(日期/格式),无副作用。

/** 取日期天数戳(忽略时分,统一 UTC 零点),用于稳定的天数差计算 */
export function dayStamp(s: string): number {
  const m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function diffDays(a: string, b: string): number {
  return Math.round((dayStamp(a) - dayStamp(b)) / 86_400_000);
}

export function diffMonths(a: string, b: string): number {
  return diffDays(a, b) / 30.4375;
}

export function addDays(iso: string, days: number): string {
  return new Date(dayStamp(iso) + days * 86_400_000).toISOString().slice(0, 10);
}

export function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}

export function sexCN(sex: "male" | "female"): string {
  return sex === "male" ? "男" : "女";
}

/** 两个供应区间是否重叠 [aStart, aStart+aDays] vs [bStart, bStart+bDays] */
export function windowsOverlap(
  aStart: string,
  aDays: number,
  bStart: string,
  bDays: number,
): boolean {
  const a0 = dayStamp(aStart);
  const a1 = a0 + aDays * 86_400_000;
  const b0 = dayStamp(bStart);
  const b1 = b0 + bDays * 86_400_000;
  return a0 <= b1 && b0 <= a1;
}
