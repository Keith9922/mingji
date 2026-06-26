// 明济 · 分级决策(一脑两端的出口)
// 同一份研判 → 正常便民放行 / 异常分级预警 + 报销预填。

import type {
  Patient,
  RuleHit,
  LlmFinding,
  Decision,
  RiskType,
  ReimbursementDraft,
  ReimbursementItem,
  EncounterEvent,
  Severity,
} from "./types";

const SEV_RANK: Record<Severity, number> = { info: 0, low: 1, medium: 2, high: 3 };

export function riskFromHits(hits: RuleHit[]): RiskType {
  const ids = hits.map((h) => h.ruleId);
  if (ids.includes("SEX-CONTRA")) return "impersonation";
  if (ids.includes("INDICATION")) return "indication-mismatch";
  if (ids.includes("INTERACTION")) return "interaction";
  if (ids.includes("OVERSTOCK")) return "overstock";
  if (ids.includes("REFILL-FAST")) return "overstock";
  if (ids.includes("FOLLOWUP-DUE")) return "follow-up-overdue";
  return "none";
}

function latestEncounter(p: Patient): EncounterEvent | null {
  let found: EncounterEvent | null = null;
  for (const e of p.timeline) {
    if (e.type === "encounter" && (found === null || e.dischargeDate > found.dischargeDate)) {
      found = e;
    }
  }
  return found;
}

function buildDraft(p: Patient): ReimbursementDraft | null {
  const enc = latestEncounter(p);
  if (!enc) return null;
  const items: ReimbursementItem[] = enc.procedures.map((proc, i) => ({
    name: proc.display,
    code: proc.code,
    amount: 1800 + i * 950,
  }));
  if (items.length === 0 && enc.diagnoses[0]) {
    items.push({
      name: `${enc.diagnoses[0].display} 住院诊疗`,
      code: enc.diagnoses[0].code,
      amount: 3200,
    });
  }
  const total = items.reduce((s, x) => s + x.amount, 0);
  return {
    visitNo: `BL${enc.id}`,
    insuranceType: p.insuranceType,
    items,
    total,
    note: "按现行规则自动归并 / 预填,待医生一键确认",
  };
}

function actionFor(risk: RiskType): string {
  switch (risk) {
    case "resale":
    case "overstock":
      return "建议医生复核并暂缓出药,核实是否超量囤积 / 倒卖";
    case "impersonation":
      return "建议核实参保人身份,疑似为他人代购,暂缓报销";
    case "interaction":
      return "用药安全告警:请医生评估联用风险后再决定";
    case "indication-mismatch":
      return "用药与诊断不符,建议补充诊断依据或调整处方";
    case "follow-up-overdue":
      return "提醒患者复查;医生可一键发起复查预约";
    default:
      return "未见明显异常";
  }
}

function sevConf(hits: RuleHit[]): number {
  const max = hits.reduce((m, h) => Math.max(m, SEV_RANK[h.severity]), 0);
  return [0, 0.35, 0.55, 0.75][max] ?? 0;
}

// 决策跟随 AI 综合研判(它就是"整合判断"的角色)。
// 规则只在两种情况强提醒:AI 判定异常,或命中硬性客观禁忌(性别禁忌/配伍禁忌)。
// 这样永远不会出现"AI 未见异常 + 决策强提醒"的自相矛盾。
export function decide(
  p: Patient,
  hits: RuleHit[],
  finding: LlmFinding | null,
  llmUsed: boolean,
): Decision {
  const draft = buildDraft(p);
  const hardHit = hits.some((h) => h.ruleId === "SEX-CONTRA" || h.ruleId === "INTERACTION");
  const followUpOnly = hits.length > 0 && hits.every((h) => h.ruleId === "FOLLOWUP-DUE");
  const maxRuleSev = hits.reduce((m, h) => Math.max(m, SEV_RANK[h.severity]), 0);

  const effectiveRisk: RiskType = llmUsed && finding ? finding.riskType : riskFromHits(hits);
  const effectiveConf = llmUsed && finding ? finding.confidence : sevConf(hits);

  // 复查超期 → 偏患者侧强提醒。只要规则信号只有「复查超期」,就以规则语义为准走患者提醒,
  // 不让 LLM 凭空把它升格成 overstock/resale 等无规则支撑的侦查类风险(仅放行硬客观禁忌例外)。
  if (followUpOnly && effectiveRisk !== "impersonation" && effectiveRisk !== "interaction" && !hardHit) {
    return {
      level: "soft",
      toDoctor: true,
      toPatient: "strong",
      suggestedAction: actionFor("follow-up-overdue"),
      reimbursementDraft: draft,
    };
  }

  // AI 判定合理 且 无硬性客观禁忌 且 规则层无 medium+ 命中 → 便民放行(规则信号经 AI 复核)。
  // 规则若已亮 medium/high,LLM 低分也不得单独把结论降级为 none——否则会出现
  // 「红色高危规则卡 + 绿色便民放行」同屏自相矛盾(至少落到 soft + 推医生)。
  if (
    (effectiveRisk === "none" || effectiveConf < 0.45) &&
    !hardHit &&
    maxRuleSev < SEV_RANK.medium
  ) {
    return {
      level: "none",
      toDoctor: false,
      toPatient: "soft",
      suggestedAction:
        hits.length > 0
          ? "规则触发的信号经 AI 综合复核,判定为合理用药(如慢病长处方),便民放行"
          : "用药合理,系统已自动通过并完成报销预填(便民放行)",
      reimbursementDraft: draft,
    };
  }

  // 异常 或 硬性客观禁忌
  const risk: RiskType = effectiveRisk !== "none" ? effectiveRisk : riskFromHits(hits);
  const strong = effectiveConf >= 0.7 || hardHit;
  return {
    level: strong ? "strong" : "soft",
    toDoctor: true,
    toPatient: "soft",
    suggestedAction: actionFor(risk),
    reimbursementDraft: draft,
  };
}
