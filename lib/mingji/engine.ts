// 明济 · 研判编排器(一脑)
// runAudit:一次性研判;researchStream:流式研判(供 SSE/NDJSON,Demo 的 wow)。

import type { AuditResult, ResearchStep } from "./types";
import { getPatient } from "./data";
import { runRules } from "./rules";
import { runLlmResearch } from "./researcher";
import { decide } from "./decision";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function runAudit(patientId: string): Promise<AuditResult> {
  const p = getPatient(patientId);
  if (!p) throw new Error(`未找到参保人 ${patientId}`);
  const ruleHits = runRules(p);
  const { finding, llmUsed } = await runLlmResearch(p, ruleHits);
  const decision = decide(p, ruleHits, finding, llmUsed);
  return {
    patientId,
    ruleHits,
    llmFinding: finding,
    decision,
    generatedAt: new Date().toISOString(),
    llmUsed,
  };
}

export async function* researchStream(patientId: string): AsyncGenerator<ResearchStep> {
  const p = getPatient(patientId);
  if (!p) {
    yield { kind: "error", message: `未找到参保人 ${patientId}` };
    return;
  }

  yield { kind: "stage", stage: "parse", label: "归集购药与诊断时间线…" };
  await sleep(320);

  yield { kind: "stage", stage: "rules", label: "规则层核查(性别 / 对症 / 复购 / 囤药 / 复查 / 配伍)…" };
  const ruleHits = runRules(p);
  for (const hit of ruleHits) {
    await sleep(300);
    yield { kind: "rule", hit };
  }
  await sleep(200);
  yield { kind: "rules-done", count: ruleHits.length };

  yield { kind: "stage", stage: "llm", label: "AI 综合研判(规则写不出来的整体判断)…" };
  yield { kind: "thinking", text: "结合诊断、用药节奏、跨店分布与累计用量,推理整体合理性…" };
  const { finding, llmUsed } = await runLlmResearch(p, ruleHits);
  yield { kind: "finding", finding, llmUsed };

  const decision = decide(p, ruleHits, finding, llmUsed);
  yield { kind: "decision", decision };

  yield {
    kind: "done",
    result: {
      patientId,
      ruleHits,
      llmFinding: finding,
      decision,
      generatedAt: new Date().toISOString(),
      llmUsed,
    },
  };
}
