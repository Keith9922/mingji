// 明济 · 患者「医保 Skill」对话能力
// 患者说一句话 → 以其真实医保情况为上下文 → 大白话回复。单次 LLM 调用,适合聊天节奏。

import type { Patient, PurchaseEvent } from "./types";
import { getPatient } from "./data";
import { runRules } from "./rules";
import { decide } from "./decision";
import { getDisposition } from "./store";
import { callLLM, llmConfigured } from "./llm";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const SYSTEM = [
  "你是参保人的医保助手,以「医保 Skill」形式装在他的个人智能体里。",
  "依据系统给你的【该参保人真实情况】,用大白话(初中文化也能懂)回答他的问题。",
  "只基于给定事实,不编造;涉及诊断或用药调整,提醒他以医生意见为准。",
  "【用药安全红线】绝不给出任何具体的服药剂量、加药 / 减药 / 停药、或「两种药一起吃安不安全」的判断;遇到这类问题,只回答「这需要医生评估,请尽快带上药盒和病历联系您的医生」,不要先抛方向性结论。",
  "温暖、简短(120 字内)、不吓人、给可操作的下一步。不用专业术语,不用 Markdown。",
].join("\n");

function diagnoses(p: Patient): string[] {
  const out: string[] = [];
  for (const e of p.timeline) {
    if (e.type === "encounter") for (const d of e.diagnoses) out.push(d.display);
    else if (e.type === "diagnosis") out.push(e.diagnosis.display);
  }
  return out;
}

function buildContext(p: Patient): string {
  const hits = runRules(p);
  const decision = decide(p, hits, null, false);
  const disp = getDisposition(p.id);
  const buys = p.timeline.filter((e): e is PurchaseEvent => e.type === "purchase");
  const recent = buys
    .slice(-4)
    .map((e) => `${e.date} ${e.drugName}×${e.quantity} @ ${e.pharmacy}`)
    .join(";");
  const dx = diagnoses(p);
  return [
    `姓名:${p.name};${p.sex === "male" ? "男" : "女"} ${p.age}岁 ${p.insuranceType}`,
    `诊断:${dx.length ? dx.join("、") : "无"}`,
    `近期购药:${recent || "无"}`,
    disp
      ? `系统研判:${decision.suggestedAction}(等级 ${decision.level})\n医生已处置:${disp.action}`
      : `系统研判:用药记录已收到。医生尚未处置——不要向参保人转述「暂缓出药 / 疑似倒卖 / 嫌疑」等侦查性结论,只温和建议带上病历和药盒找医生当面核对。`,
  ].join("\n");
}

function fallback(p: Patient, message: string): string {
  const disp = getDisposition(p.id);
  if (disp) {
    return `${p.name}您好,医生已经看过您的情况,意见是:${disp.action}。按医生说的做就行,有不舒服及时联系医生。`;
  }
  return `${p.name}您好,我是您的医保助手。关于「${message}」,建议您带上病历和药盒找医生确认最稳妥;我也会持续帮您盯着用药和复查时间。`;
}

export async function answerPatient(
  patientId: string,
  message: string,
  history: ChatTurn[],
): Promise<{ text: string; llmUsed: boolean }> {
  const p = getPatient(patientId);
  if (!p) return { text: "没找到您的参保信息,请重新选择身份。", llmUsed: false };
  if (!message.trim()) {
    return { text: "您想了解点什么?比如「我这个月的药还能报吗」「我需要复查吗」。", llmUsed: false };
  }
  if (!llmConfigured()) return { text: fallback(p, message), llmUsed: false };

  const hist = history
    .slice(-4)
    .map((t) => `${t.role === "user" ? "患者" : "助手"}:${t.content}`)
    .join("\n");
  const user = [
    `【该参保人真实情况】\n${buildContext(p)}`,
    hist ? `【最近对话】\n${hist}` : "",
    `患者问:${message}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const text = await callLLM({ system: SYSTEM, user, maxTokens: 400, temperature: 0.3 });
    return text ? { text, llmUsed: true } : { text: fallback(p, message), llmUsed: false };
  } catch {
    return { text: fallback(p, message), llmUsed: false };
  }
}
