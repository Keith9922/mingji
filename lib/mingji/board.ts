// 明济 · 监管中台聚合层(「一脑两端」的监管出口 · 副产物)
// 同一个研判大脑(runRules / riskFromHits)既服务医生与患者,又顺带把
// 「个人层面的异常用药线索」汇总给基金监管参考。
//
// 设计约束(PRD §11 边界,务必守住):
//   · 只给线索、不做处罚——定性永远靠人(医生 / 经办)。
//   · 不做职业骗保团伙识别(医保局职责)、不构建关系网、不拿异地 / IP 当判定依据。
//   · 监管线索是 byproduct,姓名脱敏展示,全程患者授权接入。
// 纯规则层派生、零 LLM 调用、固定 DEMO_NOW → 确定性可复现,适合做总览(点开再深研判)。

import type {
  PurchaseEvent,
  RiskType,
  Severity,
  RuleHit,
  Sex,
  InsuranceType,
} from "./types";
import { PATIENTS, listPatients } from "./data";
import { runRules } from "./rules";
import { riskFromHits } from "./decision";
import { DEMO_NOW } from "./config";

const SEV_RANK: Record<Severity, number> = { info: 0, low: 1, medium: 2, high: 3 };

export interface AdminLead {
  patientId: string;
  maskedName: string; // 脱敏:张**
  sex: Sex;
  age: number;
  insuranceType: InsuranceType;
  primaryCondition: string;
  scenario: string;
  riskType: RiskType;
  severity: Severity; // 最高规则严重度
  priority: number; // 0..3
  signalCount: number;
  topEvidence: string; // 最高 severity 规则的首条证据
  hits: RuleHit[]; // 完整规则证据链(详情展示)
  exposure: number; // 该参保人医保报销额合计(疑似可核实敞口,样本真实值)
}

export interface AdminKpi {
  sampleSize: number; // 本样本研判量
  abnormal: number; // 监管异常线索数
  followUp: number; // 转患者端的复查 / 用药管理提醒数
  passed: number; // 便民放行数
  exposure: number; // 疑似基金敞口合计(样本真实值,元)
}

export interface AdminDist {
  riskType: RiskType;
  count: number;
}

export interface AdminBoard {
  asOf: string;
  kpi: AdminKpi;
  dist: AdminDist[];
  leads: AdminLead[];
}

function maskName(name: string): string {
  if (!name) return "**";
  return name[0] + "*".repeat(Math.max(1, name.length - 1));
}

/** 把全量参保人跑一遍规则层,聚合出监管视图。复查超期 / 正常 / 异地不进监管线索。 */
export function buildAdminBoard(): AdminBoard {
  const summaries = Object.fromEntries(listPatients().map((s) => [s.id, s]));
  const leads: AdminLead[] = [];
  let followUp = 0;
  let passed = 0;

  for (const p of PATIENTS) {
    const hits = runRules(p);

    if (hits.length === 0) {
      passed += 1; // 无任何信号 → 便民放行(含 P6 异地术后:异地不当判定依据)
      continue;
    }
    // 复查超期等「用药管理提醒」归患者端,不计入监管线索
    const monitorHits = hits.filter((h) => h.ruleId !== "FOLLOWUP-DUE");
    const maxSev = monitorHits.reduce((m, h) => Math.max(m, SEV_RANK[h.severity]), 0);
    if (monitorHits.length === 0 || maxSev < SEV_RANK.medium) {
      followUp += 1; // 仅复查超期 / 仅低级提示 → 转患者端提醒
      continue;
    }

    const top = monitorHits
      .slice()
      .sort((a, b) => SEV_RANK[b.severity] - SEV_RANK[a.severity])[0];
    const s = summaries[p.id];
    const exposure = p.timeline
      .filter((e): e is PurchaseEvent => e.type === "purchase")
      .reduce((sum, e) => sum + (e.reimbursed || 0), 0);

    leads.push({
      patientId: p.id,
      maskedName: maskName(p.name),
      sex: p.sex,
      age: p.age,
      insuranceType: p.insuranceType,
      primaryCondition: s?.primaryCondition ?? "—",
      scenario: s?.scenario ?? "—",
      riskType: riskFromHits(monitorHits),
      severity: top.severity,
      priority: maxSev,
      signalCount: monitorHits.length,
      topEvidence: top.evidence[0] ?? top.detail,
      hits: monitorHits,
      exposure: Math.round(exposure),
    });
  }

  leads.sort((a, b) => b.priority - a.priority || b.exposure - a.exposure);

  const dist = aggregateDist(leads);
  const exposure = leads.reduce((s, l) => s + l.exposure, 0);

  return {
    asOf: DEMO_NOW,
    kpi: {
      sampleSize: PATIENTS.length,
      abnormal: leads.length,
      followUp,
      passed,
      exposure,
    },
    dist,
    leads,
  };
}

function aggregateDist(leads: AdminLead[]): AdminDist[] {
  const m = new Map<RiskType, number>();
  for (const l of leads) m.set(l.riskType, (m.get(l.riskType) ?? 0) + 1);
  return [...m.entries()]
    .map(([riskType, count]) => ({ riskType, count }))
    .sort((a, b) => b.count - a.count);
}
