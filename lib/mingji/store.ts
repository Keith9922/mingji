// 明济 · 处置记录(内存态,demo 用)
// 单一职责:仅存"医生对某参保人做了什么处置",供患者端对齐解释读取。

export interface Disposition {
  patientId: string;
  action: string;
  doctor: string;
  at: string;
}

const dispositions = new Map<string, Disposition>();

export function setDisposition(d: Disposition): void {
  dispositions.set(d.patientId, d);
}

export function getDisposition(patientId: string): Disposition | undefined {
  return dispositions.get(patientId);
}
