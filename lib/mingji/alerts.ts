// 明济 · 医生端主动提醒预扫(仅规则层,毫秒级,不调 LLM)
// "助手已替你筛出需复核的参保人";点开某人再跑完整 AI 研判。

import type { PatientSummary, Severity } from "./types";
import { PATIENTS, listPatients } from "./data";
import { runRules } from "./rules";

export interface AlertSummary extends PatientSummary {
  priority: number; // 0..3,取最高规则严重度
  topSignal: string; // 最高严重度规则标题
  signalCount: number;
}

const SEV: Record<Severity, number> = { info: 0, low: 1, medium: 2, high: 3 };

export function scanAlerts(): AlertSummary[] {
  const byId = Object.fromEntries(listPatients().map((s) => [s.id, s]));
  const out: AlertSummary[] = [];
  for (const p of PATIENTS) {
    const hits = runRules(p);
    const priority = hits.reduce((m, h) => Math.max(m, SEV[h.severity]), 0);
    const top = hits.slice().sort((a, b) => SEV[b.severity] - SEV[a.severity])[0];
    const summary = byId[p.id];
    if (!summary) continue;
    out.push({
      ...summary,
      priority,
      topSignal: top ? top.title : "未见信号",
      signalCount: hits.length,
    });
  }
  out.sort((a, b) => b.priority - a.priority || b.signalCount - a.signalCount);
  return out;
}
