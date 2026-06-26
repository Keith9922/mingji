// 明济 · LLM 综合研判(规则写不出来的整体判断)
// 关键边界:规则层做确定性信号;这里只做"跨时间/跨店/对症/累计量"的整体推理。
// LLM 不可用时优雅降级为规则汇总(llmUsed=false),绝不让整页崩。

import type { Patient, RuleHit, LlmFinding, RiskType } from "./types";
import { callLLMJson, llmConfigured } from "./llm";
import { getDrug } from "./drug-kb";

const VALID_RISK: RiskType[] = [
  "none",
  "overstock",
  "resale",
  "impersonation",
  "indication-mismatch",
  "interaction",
  "follow-up-overdue",
];

const SYSTEM = [
  "你是资深医保用药审核专家。给你一名参保人的【纵向购药+诊断时间线】和【规则引擎已命中的硬信号】。",
  "你的任务不是重复规则,而是做规则写不出来的【整体研判】:综合用药时间节奏、跨药店分布、诊断与用药是否匹配、累计用量,判断该参保人的购药行为整体上是否异常、属于哪类风险、可信度多少,并给出能被医生核实的证据链。",
  "保持克制:有真实诊断支撑的合理用药不要误报;证据不足时调低 confidence。",
  "只输出 JSON,不要任何额外文字。格式:",
  '{"suspicion":"一句话结论","riskType":"none|overstock|resale|impersonation|indication-mismatch|interaction|follow-up-overdue","confidence":0到1的小数,"evidence":["逐条证据"],"reasoning":"50字内推理"}',
].join("\n");

function renderTimeline(p: Patient): string {
  const lines: string[] = [];
  for (const e of p.timeline) {
    if (e.type === "diagnosis") {
      lines.push(`${e.date} 诊断 ${e.diagnosis.display}(${e.diagnosis.code})`);
    } else if (e.type === "encounter") {
      lines.push(
        `${e.admissionDate.slice(0, 10)}~${e.dischargeDate.slice(0, 10)} 住院 ${e.department} 诊断:${e.diagnoses
          .map((d) => d.display)
          .join("、")} 手术:${e.procedures.map((x) => x.display).join("、") || "无"}`,
      );
    } else if (e.type === "lab") {
      lines.push(`${e.date} 检验 ${e.code.display}=${e.value}${e.unit}(参考 ${e.refLow}-${e.refHigh})`);
    } else {
      const d = getDrug(e.drugCode);
      lines.push(
        `${e.date} 购药 ${e.drugName} ×${e.quantity}(${e.daysSupply}天量)@${e.pharmacy}` +
          (d ? ` 适应症ICD:${d.indications.join("/")} 月合理上限${d.monthlyMaxQuantity}` : ""),
      );
    }
  }
  return lines.join("\n");
}

function buildUser(p: Patient, hits: RuleHit[]): string {
  const hitText = hits.length
    ? hits.map((h) => `- [${h.severity}] ${h.title}:${h.detail}`).join("\n")
    : "(无)";
  return [
    `参保人(已匿名):${p.sex === "male" ? "男" : "女"} ${p.age}岁 ${p.insuranceType}`,
    `时间线:\n${renderTimeline(p)}`,
    `规则已命中:\n${hitText}`,
    "请输出整体研判 JSON。",
  ].join("\n\n");
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
}

function normalize(f: LlmFinding): LlmFinding {
  return {
    suspicion: String(f.suspicion ?? "").slice(0, 120) || "未见明显异常",
    riskType: VALID_RISK.includes(f.riskType) ? f.riskType : "none",
    confidence: clamp01(Number(f.confidence)),
    evidence: Array.isArray(f.evidence) ? f.evidence.map((x) => String(x)).slice(0, 6) : [],
    reasoning: String(f.reasoning ?? "").slice(0, 200),
  };
}

const RISK_BY_RULE: Record<string, RiskType> = {
  "SEX-CONTRA": "impersonation",
  INDICATION: "indication-mismatch",
  INTERACTION: "interaction",
  OVERSTOCK: "overstock",
  "REFILL-FAST": "overstock",
  "FOLLOWUP-DUE": "follow-up-overdue",
};

function fallbackFinding(hits: RuleHit[]): LlmFinding {
  if (hits.length === 0) {
    return {
      suspicion: "未见异常,用药与诊断匹配",
      riskType: "none",
      confidence: 0.1,
      evidence: ["规则层未命中任何异常信号"],
      reasoning: "规则层全部通过",
    };
  }
  const top = hits[0];
  const conf = top.severity === "high" ? 0.75 : top.severity === "medium" ? 0.55 : 0.35;
  return {
    suspicion: `${top.title}(规则判定)`,
    riskType: RISK_BY_RULE[top.ruleId] ?? "none",
    confidence: conf,
    evidence: hits.flatMap((h) => h.evidence).slice(0, 6),
    reasoning: "LLM 暂不可用,降级为规则汇总",
  };
}

export async function runLlmResearch(
  p: Patient,
  hits: RuleHit[],
): Promise<{ finding: LlmFinding; llmUsed: boolean }> {
  if (!llmConfigured()) return { finding: fallbackFinding(hits), llmUsed: false };
  try {
    const raw = await callLLMJson<LlmFinding>({
      system: SYSTEM,
      user: buildUser(p, hits),
      maxTokens: 900,
      temperature: 0.2,
    });
    return { finding: normalize(raw), llmUsed: true };
  } catch {
    return { finding: fallbackFinding(hits), llmUsed: false };
  }
}
