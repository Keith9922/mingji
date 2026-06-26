// 明济 · CDSS 规则层(确定性硬信号)
// 设计原则(参考 healthcare-cdss-patterns):纯函数、零副作用、可测试。
// 这一层只做"规则能判的";写不成规则的整体研判交给 LLM(researcher.ts)。

import type { Patient, PurchaseEvent, RuleHit, DrugKnowledge } from "./types";
import { getDrug } from "./drug-kb";
import { diffDays, diffMonths, sexCN, windowsOverlap } from "./util";
import { DEMO_NOW } from "./config";

function purchases(p: Patient): PurchaseEvent[] {
  return p.timeline.filter((e): e is PurchaseEvent => e.type === "purchase");
}

function patientDiagnoses(p: Patient): string[] {
  const codes: string[] = [];
  for (const e of p.timeline) {
    if (e.type === "encounter") for (const d of e.diagnoses) codes.push(d.code);
    else if (e.type === "diagnosis") codes.push(e.diagnosis.code);
  }
  return codes;
}

function matchesIndication(dxCodes: string[], drug: DrugKnowledge): boolean {
  return dxCodes.some((c) => drug.indications.some((pre) => c.startsWith(pre)));
}

function ruleSex(p: Patient): RuleHit[] {
  const hits: RuleHit[] = [];
  for (const pur of purchases(p)) {
    const drug = getDrug(pur.drugCode);
    if (!drug || !drug.sexRestriction) continue;
    if (drug.sexRestriction !== p.sex) {
      hits.push({
        ruleId: "SEX-CONTRA",
        title: "性别-药品禁忌",
        severity: "high",
        detail: `${sexCN(p.sex)}性参保人购买了仅限${sexCN(drug.sexRestriction)}性使用的药品`,
        evidence: [
          `参保人性别:${sexCN(p.sex)}`,
          `${drug.name} 仅限${sexCN(drug.sexRestriction)}性使用(ATC ${drug.atc})`,
          `购买记录:${pur.date} @ ${pur.pharmacy},追溯码 ${pur.traceCode}`,
        ],
        guideline: "性别-适应症禁忌核查",
      });
    }
  }
  return hits;
}

function ruleIndication(p: Patient): RuleHit[] {
  const dx = patientDiagnoses(p);
  const seen = new Set<string>();
  const hits: RuleHit[] = [];
  for (const pur of purchases(p)) {
    const drug = getDrug(pur.drugCode);
    if (!drug || !drug.chronic || seen.has(drug.code)) continue;
    seen.add(drug.code);
    if (!matchesIndication(dx, drug)) {
      hits.push({
        ruleId: "INDICATION",
        title: "用药与诊断不匹配",
        severity: "medium",
        detail: `长期购买 ${drug.name},但病史无对应诊断`,
        evidence: [
          `${drug.name} 适用于 ICD-10:${drug.indications.join(" / ")}`,
          `参保人现有诊断:${dx.length ? dx.join("、") : "无相关诊断记录"}`,
          `慢病用药却无对应诊断,需核实是否为他人代购`,
        ],
        guideline: "对症性核查",
      });
    }
  }
  return hits;
}

function ruleRefill(p: Patient): RuleHit[] {
  const byDrug = new Map<string, PurchaseEvent[]>();
  for (const pur of purchases(p)) {
    const arr = byDrug.get(pur.drugCode) ?? [];
    arr.push(pur);
    byDrug.set(pur.drugCode, arr);
  }
  const hits: RuleHit[] = [];
  for (const [code, list] of byDrug) {
    const drug = getDrug(code);
    if (!drug) continue;
    list.sort((a, b) => diffDays(a.date, b.date));
    for (let i = 1; i < list.length; i++) {
      const prev = list[i - 1];
      const cur = list[i];
      const gap = diffDays(cur.date, prev.date);
      const expected = prev.daysSupply;
      if (gap >= 0 && gap < expected * 0.7) {
        const ratio = gap / expected;
        hits.push({
          ruleId: "REFILL-FAST",
          title: "复购过频",
          severity: ratio < 0.5 ? "high" : "medium",
          detail: `${drug.name} 上次用量未到期即再次购买`,
          evidence: [
            `${prev.date} 购入 ${prev.daysSupply} 天用量`,
            `仅隔 ${gap} 天(应约 ${expected} 天)即于 ${cur.date} 再次购买 @ ${cur.pharmacy}`,
            `提前 ${Math.round((1 - ratio) * 100)}%`,
          ],
          guideline: "复购周期核查",
        });
      }
    }
  }
  return hits;
}

function ruleOverstock(p: Patient, asOf: string): RuleHit[] {
  const byDrug = new Map<string, PurchaseEvent[]>();
  for (const pur of purchases(p)) {
    const ago = diffDays(asOf, pur.date);
    if (ago < 0 || ago > 90) continue;
    const arr = byDrug.get(pur.drugCode) ?? [];
    arr.push(pur);
    byDrug.set(pur.drugCode, arr);
  }
  const hits: RuleHit[] = [];
  const cap = Math.round(90 * 1.5);
  for (const [code, list] of byDrug) {
    const drug = getDrug(code);
    if (!drug) continue;
    const totalDays = list.reduce((s, x) => s + x.daysSupply, 0);
    const pharmacies = new Set(list.map((x) => x.pharmacy));
    if (totalDays > cap) {
      hits.push({
        ruleId: "OVERSTOCK",
        title: "超量囤药",
        severity: totalDays > 90 * 2.5 ? "high" : "medium",
        detail: `${drug.name} 近 90 天累计购药量远超合理疗程`,
        evidence: [
          `近 90 天累计 ${totalDays} 天用量(合理上限约 ${cap} 天)`,
          `购买 ${list.length} 次,涉及 ${pharmacies.size} 家药店${pharmacies.size >= 3 ? "(跨店扫货)" : ""}`,
          drug.highResaleRisk ? `${drug.name} 属易回流高风险药` : `单一诊断难以支撑此用量`,
        ],
        guideline: "累计用量 / 回流药核查",
      });
    }
  }
  return hits;
}

function lastReviewDate(p: Patient): string | null {
  let latest: string | null = null;
  for (const e of p.timeline) {
    let d: string | null = null;
    if (e.type === "lab") d = e.date;
    else if (e.type === "encounter") d = e.dischargeDate;
    if (d && (latest === null || diffDays(d, latest) > 0)) latest = d;
  }
  return latest;
}

function ruleFollowUp(p: Patient, asOf: string): RuleHit[] {
  const dx = patientDiagnoses(p);
  const seen = new Set<string>();
  const review = lastReviewDate(p);
  const hits: RuleHit[] = [];
  for (const pur of purchases(p)) {
    const drug = getDrug(pur.drugCode);
    if (!drug || !drug.chronic || drug.followUpMonths === null) continue;
    if (!matchesIndication(dx, drug)) continue; // 仅对症的慢病才提醒复查
    if (seen.has(drug.code)) continue;
    seen.add(drug.code);
    const months = review ? diffMonths(asOf, review) : diffMonths(asOf, pur.date);
    if (months > drug.followUpMonths) {
      hits.push({
        ruleId: "FOLLOWUP-DUE",
        title: "复查超期",
        severity: months > drug.followUpMonths * 2 ? "medium" : "low",
        detail: `${drug.name} 为慢病长期用药,复查已超期`,
        evidence: [
          `${drug.name} 建议每 ${drug.followUpMonths} 个月复查一次`,
          review ? `上次复查 / 检验:${review}` : `未见复查 / 检验记录`,
          `距今约 ${months.toFixed(1)} 个月,已超期`,
        ],
        guideline: "慢病复查周期(参考 ADA / NICE,需本地化)",
      });
    }
  }
  return hits;
}

function ruleInteraction(p: Patient): RuleHit[] {
  const purs = purchases(p);
  const hits: RuleHit[] = [];
  const reported = new Set<string>();
  for (let i = 0; i < purs.length; i++) {
    const a = purs[i];
    const da = getDrug(a.drugCode);
    if (!da || da.interactsWith.length === 0) continue;
    for (let j = 0; j < purs.length; j++) {
      if (i === j) continue;
      const b = purs[j];
      if (!da.interactsWith.includes(b.drugCode)) continue;
      const db = getDrug(b.drugCode);
      if (!db) continue;
      if (!windowsOverlap(a.date, a.daysSupply, b.date, b.daysSupply)) continue;
      const key = [a.drugCode, b.drugCode].sort().join("+");
      if (reported.has(key)) continue;
      reported.add(key);
      hits.push({
        ruleId: "INTERACTION",
        title: "配伍禁忌 / 相互作用",
        severity: "high",
        detail: `${da.name} 与 ${db.name} 同期使用存在相互作用风险`,
        evidence: [
          `${a.date} 购入 ${da.name}`,
          `${b.date} 购入 ${db.name}`,
          `两药供应期重叠,联用增加出血等风险,需医生评估`,
        ],
        guideline: "药物相互作用核查(DrugBank interactions)",
      });
    }
  }
  return hits;
}

/** 跑全部确定性规则,返回命中清单 */
export function runRules(p: Patient, asOf: string = DEMO_NOW): RuleHit[] {
  return [
    ...ruleSex(p),
    ...ruleIndication(p),
    ...ruleRefill(p),
    ...ruleOverstock(p, asOf),
    ...ruleFollowUp(p, asOf),
    ...ruleInteraction(p),
  ];
}
