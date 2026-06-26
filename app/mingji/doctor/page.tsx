"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { TopBar } from "../_components/top-bar";
import {
  Stethoscope,
  Pill,
  Hospital,
  FlaskConical,
  ClipboardList,
  Brain,
  ShieldAlert,
  TriangleAlert,
  CircleCheck,
  Loader,
  Sparkles,
  ScanSearch,
  ReceiptText,
  ChevronRight,
  BellRing,
} from "lucide-react";
import type {
  Patient,
  RuleHit,
  LlmFinding,
  Decision,
  ResearchStep,
  Severity,
  RiskType,
  TimelineEvent,
} from "@/lib/mingji/types";
import type { AlertSummary } from "@/lib/mingji/alerts";
import type { Disposition } from "@/lib/mingji/store";

const RISK_CN: Record<RiskType, string> = {
  none: "未见异常",
  overstock: "超量囤药",
  resale: "倒卖回流",
  impersonation: "冒名 / 代购",
  "indication-mismatch": "对症不符",
  interaction: "配伍禁忌",
  "follow-up-overdue": "复查超期",
};

function sevChip(sev: Severity): string {
  switch (sev) {
    case "high":
      return "border-red-200 bg-red-50 text-red-700";
    case "medium":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "low":
      return "border-sky-200 bg-sky-50 text-sky-700";
    default:
      return "border-stone-200 bg-stone-50 text-stone-600";
  }
}
function sevDot(sev: Severity): string {
  switch (sev) {
    case "high":
      return "bg-red-500";
    case "medium":
      return "bg-amber-500";
    case "low":
      return "bg-sky-500";
    default:
      return "bg-stone-400";
  }
}
function sevCN(sev: Severity): string {
  return sev === "high" ? "高" : sev === "medium" ? "中" : sev === "low" ? "低" : "提示";
}

type Phase = "idle" | "running" | "done";

export default function DoctorPage() {
  const [alerts, setAlerts] = useState<AlertSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [stage, setStage] = useState<string>("");
  const [ruleHits, setRuleHits] = useState<RuleHit[]>([]);
  const [rulesDone, setRulesDone] = useState(false);
  const [thinking, setThinking] = useState<string>("");
  const [finding, setFinding] = useState<LlmFinding | null>(null);
  const [llmUsed, setLlmUsed] = useState(false);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [disposition, setDisposition] = useState<Disposition | null>(null);
  const [confirming, setConfirming] = useState(false);
  const runningRef = useRef(false);

  useEffect(() => {
    fetch("/api/mingji/alerts")
      .then((r) => r.json() as Promise<{ alerts: AlertSummary[] }>)
      .then((d) => setAlerts(d.alerts))
      .catch(() => toast.error("提醒列表加载失败"));
  }, []);

  const resetResearch = useCallback(() => {
    setPhase("idle");
    setStage("");
    setRuleHits([]);
    setRulesDone(false);
    setThinking("");
    setFinding(null);
    setLlmUsed(false);
    setDecision(null);
    setDisposition(null);
  }, []);

  const selectPatient = useCallback(
    async (id: string) => {
      if (runningRef.current) return;
      setSelectedId(id);
      resetResearch();
      setPatient(null);
      try {
        const r = await fetch(`/api/mingji/patients?id=${id}`);
        if (!r.ok) throw new Error();
        setPatient((await r.json()) as Patient);
      } catch {
        toast.error("患者时间线加载失败");
      }
    },
    [resetResearch],
  );

  const runResearch = useCallback(async () => {
    if (!selectedId || runningRef.current) return;
    runningRef.current = true;
    resetResearch();
    setPhase("running");
    try {
      const res = await fetch("/api/mingji/research", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ patientId: selectedId }),
      });
      if (!res.body) throw new Error("无响应流");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          handleStep(JSON.parse(line) as ResearchStep);
        }
      }
      setPhase("done");
    } catch {
      toast.error("研判过程出错");
      setPhase("done");
    } finally {
      runningRef.current = false;
    }
  }, [selectedId, resetResearch]);

  function handleStep(step: ResearchStep) {
    switch (step.kind) {
      case "stage":
        setStage(step.label);
        break;
      case "rule":
        setRuleHits((prev) => [...prev, step.hit]);
        break;
      case "rules-done":
        setRulesDone(true);
        break;
      case "thinking":
        setThinking(step.text);
        break;
      case "finding":
        setFinding(step.finding);
        setLlmUsed(step.llmUsed);
        break;
      case "decision":
        setDecision(step.decision);
        break;
      case "error":
        toast.error(step.message);
        break;
      default:
        break;
    }
  }

  const confirmDisposition = useCallback(async () => {
    if (!selectedId || !decision || confirming) return;
    setConfirming(true);
    try {
      const r = await fetch("/api/mingji/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ patientId: selectedId, action: decision.suggestedAction }),
      });
      const d = (await r.json()) as { ok?: boolean; disposition?: Disposition };
      if (!d.ok || !d.disposition) throw new Error();
      setDisposition(d.disposition);
      toast.success("已记录处置,患者端「医保 Skill」将收到对齐解释");
    } catch {
      toast.error("处置提交失败");
    } finally {
      setConfirming(false);
    }
  }, [selectedId, decision, confirming]);

  return (
    <div className="min-h-dvh">
      <TopBar active="doctor" />

      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[300px_1fr]">
        {/* 助手提醒收件箱 */}
        <aside className="lg:sticky lg:top-[68px] lg:self-start">
          <div className="mb-2 flex items-center gap-2 px-1">
            <BellRing className="h-4 w-4 text-emerald-600" strokeWidth={2} />
            <h2 className="text-sm font-semibold text-stone-900">明济助手 · 待复核</h2>
            {alerts.filter((a) => a.priority >= 2).length > 0 && (
              <span className="ml-auto rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                {alerts.filter((a) => a.priority >= 2).length} 待处理
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2">
            {alerts.map((p) => (
              <button
                key={p.id}
                onClick={() => selectPatient(p.id)}
                className={`rounded-2xl border p-3 text-left transition-colors hover:border-stone-300 ${priorityTone(
                  p.priority,
                )} ${p.id === selectedId ? "ring-1 ring-emerald-300" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-stone-900">{p.name}</span>
                  <span className="text-xs text-stone-400">
                    {p.sex === "male" ? "男" : "女"} · {p.age}岁
                  </span>
                </div>
                <div className="mt-1 text-xs text-stone-500">
                  {p.insuranceType} · {p.primaryCondition}
                </div>
                <div className="mt-2">
                  <PriorityBadge priority={p.priority} signal={p.topSignal} />
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* 研判面板 */}
        <main className="min-w-0">
          {!patient ? (
            <EmptyState />
          ) : (
            <div className="flex flex-col gap-4">
              <PatientHeader patient={patient} />

              {phase === "idle" && (
                <button
                  onClick={runResearch}
                  className="inline-flex w-fit items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                >
                  <ScanSearch className="h-4.5 w-4.5" strokeWidth={2} />
                  开始研判
                </button>
              )}

              {phase !== "idle" && (
                <>
                  <StageBar phase={phase} stage={stage} />
                  <RuleSection hits={ruleHits} rulesDone={rulesDone} />
                  {(thinking || finding) && (
                    <FindingSection
                      thinking={thinking}
                      finding={finding}
                      llmUsed={llmUsed}
                      phase={phase}
                    />
                  )}
                  {decision && (
                    <DecisionSection
                      decision={decision}
                      disposition={disposition}
                      confirming={confirming}
                      onConfirm={confirmDisposition}
                    />
                  )}
                  {phase === "done" && finding && finding.riskType !== "none" && (
                    <EvolutionCard finding={finding} />
                  )}
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/* ---------- 子组件 ---------- */

function EmptyState() {
  return (
    <div className="grid min-h-[60vh] place-items-center rounded-3xl border border-dashed border-stone-300 bg-white/60 p-8 text-center">
      <div>
        <ScanSearch className="mx-auto h-10 w-10 text-stone-300" strokeWidth={1.5} />
        <p className="mt-3 text-sm text-stone-500">从左侧选择一位参保人,开始购药行为研判</p>
      </div>
    </div>
  );
}

function distilledRule(risk: RiskType): string {
  switch (risk) {
    case "resale":
    case "overstock":
      return "慢病同一药品 90 天累计用量 > 2.5× 疗程,且跨 ≥3 家药店购买 → 标记囤药 / 回流嫌疑";
    case "impersonation":
      return "购药与本人诊断或性别不匹配(男性购妇科药、无相关诊断却长期购药)→ 标记冒名 / 代购嫌疑";
    case "interaction":
      return "高出血风险药物联用(如华法林 + 阿司匹林)供应期重叠 → 触发用药安全告警";
    case "indication-mismatch":
      return "长期购买慢病药但病史无对应诊断 → 提示补充诊断依据";
    case "follow-up-overdue":
      return "慢病长期用药超过复查周期且无检验记录 → 触发复查提醒";
    default:
      return "";
  }
}

function EvolutionCard({ finding }: { finding: LlmFinding }) {
  const rule = distilledRule(finding.riskType);
  const [adopted, setAdopted] = useState(false);
  if (!rule) return null;
  return (
    <section className="mj-rise rounded-3xl border border-violet-200 bg-violet-50/50 p-5">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4.5 w-4.5 text-violet-600" strokeWidth={2} />
        <h3 className="text-sm font-semibold text-stone-900">明济 · 自进化</h3>
        <span className="ml-auto text-xs text-stone-400">从本例蒸馏候选规则</span>
      </div>
      <p className="mt-3 rounded-lg border border-violet-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-stone-700">
        {rule}
      </p>
      {adopted ? (
        <div className="mt-3 flex items-center gap-2 text-sm text-violet-700">
          <CircleCheck className="h-4 w-4" />
          已沉淀入规则库,下次同类可秒级命中(demo)
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={() => {
              setAdopted(true);
              toast.success("候选规则已采纳入库");
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
          >
            <CircleCheck className="h-4 w-4" />
            采纳入库
          </button>
          <button
            onClick={() => toast("已忽略该候选规则")}
            className="rounded-2xl border border-stone-200 px-4 py-2 text-sm font-medium text-stone-500 transition-colors hover:border-stone-300"
          >
            忽略
          </button>
        </div>
      )}
    </section>
  );
}

function priorityTone(priority: number): string {
  if (priority >= 3) return "border-red-200 bg-red-50/60";
  if (priority === 2) return "border-amber-200 bg-amber-50/50";
  return "border-stone-200 bg-white";
}

function PriorityBadge({ priority, signal }: { priority: number; signal: string }) {
  if (priority >= 3) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        高危 · {signal}
      </span>
    );
  }
  if (priority === 2) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        关注 · {signal}
      </span>
    );
  }
  if (priority === 1) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-700">
        提示 · {signal}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      正常
    </span>
  );
}

function PatientHeader({ patient }: { patient: Patient }) {
  return (
    <section className="mj-rise rounded-3xl border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h1 className="text-xl font-bold text-stone-900">{patient.name}</h1>
          <span className="text-sm text-stone-500">
            {patient.sex === "male" ? "男" : "女"} · {patient.age}岁 · {patient.insuranceType}
          </span>
        </div>
      </div>
      <ol className="mt-4 space-y-1.5">
        {patient.timeline.map((e) => (
          <TimelineRow key={e.id} ev={e} />
        ))}
      </ol>
    </section>
  );
}

function TimelineRow({ ev }: { ev: TimelineEvent }) {
  let icon = <Pill className="h-4 w-4 text-emerald-600" />;
  let text = "";
  if (ev.type === "purchase") {
    icon = <Pill className="h-4 w-4 text-emerald-600" />;
    text = `购药 ${ev.drugName} ×${ev.quantity}(${ev.daysSupply}天)@ ${ev.pharmacy}`;
  } else if (ev.type === "diagnosis") {
    icon = <Stethoscope className="h-4 w-4 text-sky-600" />;
    text = `诊断 ${ev.diagnosis.display}(${ev.diagnosis.code})`;
  } else if (ev.type === "encounter") {
    icon = <Hospital className="h-4 w-4 text-indigo-600" />;
    text = `住院 ${ev.department}:${ev.diagnoses.map((d) => d.display).join("、")}`;
  } else {
    icon = <FlaskConical className="h-4 w-4 text-violet-600" />;
    text = `检验 ${ev.code.display} = ${ev.value}${ev.unit}`;
  }
  return (
    <li className="flex items-start gap-2.5 text-sm">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="w-[88px] shrink-0 tnum text-xs text-stone-400">{ev.date.slice(0, 10)}</span>
      <span className="text-stone-700">{text}</span>
    </li>
  );
}

function StageBar({ phase, stage }: { phase: Phase; stage: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-stone-200 bg-white px-4 py-3">
      {phase === "running" ? (
        <Loader className="h-4 w-4 shrink-0 animate-spin text-emerald-600" />
      ) : (
        <CircleCheck className="h-4 w-4 shrink-0 text-emerald-600" />
      )}
      <span className="text-sm text-stone-600">
        {phase === "running" ? stage || "研判中…" : "研判完成"}
      </span>
    </div>
  );
}

function RuleSection({ hits, rulesDone }: { hits: RuleHit[]; rulesDone: boolean }) {
  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <ClipboardList className="h-4.5 w-4.5 text-stone-500" strokeWidth={2} />
        <h3 className="text-sm font-semibold text-stone-900">规则层 · 确定性信号</h3>
        <span className="ml-auto text-xs text-stone-400">规则看到「点」</span>
      </div>
      {hits.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">
          {rulesDone ? "规则层未命中任何异常信号。" : "核查中…"}
        </p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {hits.map((h, i) => (
            <div
              key={`${h.ruleId}-${i}`}
              className={`mj-rise rounded-2xl border p-3 ${sevChip(h.severity)}`}
              style={{ animationDelay: `${Math.min(i, 6) * 40}ms` }}
            >
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 shrink-0 rounded-full ${sevDot(h.severity)}`} />
                <span className="text-sm font-semibold">{h.title}</span>
                <span className="ml-auto rounded-md bg-white/70 px-1.5 py-0.5 text-[11px] font-medium opacity-80">
                  {sevCN(h.severity)}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-stone-600">{h.detail}</p>
              <ul className="mt-2 space-y-1">
                {h.evidence.map((line, j) => (
                  <li key={j} className="flex gap-1.5 text-xs text-stone-500">
                    <span className="select-none text-stone-300">·</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function FindingSection({
  thinking,
  finding,
  llmUsed,
  phase,
}: {
  thinking: string;
  finding: LlmFinding | null;
  llmUsed: boolean;
  phase: Phase;
}) {
  const conf = finding ? Math.round(finding.confidence * 100) : 0;
  const tone =
    conf >= 70 ? "bg-red-500" : conf >= 45 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <section className="rounded-3xl border border-emerald-200 bg-emerald-50/40 p-5">
      <div className="flex items-center gap-2">
        <Brain className="h-4.5 w-4.5 text-emerald-600" strokeWidth={2} />
        <h3 className="text-sm font-semibold text-stone-900">AI 综合研判 · 整体判断</h3>
        <span className="ml-auto inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-700">
          <Sparkles className="h-3 w-3" />
          {llmUsed ? "MiniMax-M3 实时生成" : "规则降级"}
        </span>
      </div>

      {!finding ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-stone-500">
          <span className="mj-dot h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {thinking || "推理中…"}
        </p>
      ) : (
        <div className="mt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold text-stone-900">{finding.suspicion}</span>
            <span className="rounded-md bg-stone-900 px-2 py-0.5 text-[11px] font-medium text-white">
              {RISK_CN[finding.riskType]}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-xs text-stone-500">置信度</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
              <div className={`mj-bar h-full ${tone}`} style={{ width: `${conf}%` }} />
            </div>
            <span className="tnum w-10 text-right text-sm font-semibold text-stone-900">{conf}%</span>
          </div>

          {finding.evidence.length > 0 && (
            <div className="mt-4">
              <div className="text-xs font-medium text-stone-400">证据链(规则串成「面」)</div>
              <ol className="mt-2 space-y-1.5">
                {finding.evidence.map((line, i) => (
                  <li key={i} className="flex gap-2 text-sm text-stone-700">
                    <span className="tnum mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full bg-emerald-100 text-[10px] font-semibold text-emerald-700">
                      {i + 1}
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {finding.reasoning && phase === "done" && (
            <p className="mt-3 rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500">
              推理:{finding.reasoning}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function DecisionSection({
  decision,
  disposition,
  confirming,
  onConfirm,
}: {
  decision: Decision;
  disposition: Disposition | null;
  confirming: boolean;
  onConfirm: () => void;
}) {
  const isNone = decision.level === "none";
  const banner = isNone
    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
    : decision.level === "strong"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-amber-200 bg-amber-50 text-amber-800";
  const Icon = isNone ? CircleCheck : decision.level === "strong" ? ShieldAlert : TriangleAlert;

  return (
    <section className="flex flex-col gap-4">
      <div className={`mj-rise flex items-start gap-3 rounded-3xl border p-4 ${banner}`}>
        <Icon className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2} />
        <div>
          <div className="text-sm font-semibold">
            {isNone ? "便民放行" : decision.level === "strong" ? "强提醒 · 需医生处置" : "提醒 · 建议复核"}
          </div>
          <p className="mt-0.5 text-sm opacity-90">{decision.suggestedAction}</p>
        </div>
      </div>

      {decision.toDoctor && !isNone && (
        <div className="rounded-3xl border border-stone-200 bg-white p-4">
          {disposition ? (
            <div className="flex items-center gap-2 text-sm text-emerald-700">
              <CircleCheck className="h-4.5 w-4.5" />
              已处置:{disposition.action}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-stone-500">医生确认后,处置将同步至患者端</span>
              <button
                onClick={onConfirm}
                disabled={confirming}
                className="ml-auto inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                {confirming ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <CircleCheck className="h-4 w-4" />
                )}
                一键确认处置
              </button>
            </div>
          )}
        </div>
      )}

      {decision.reimbursementDraft && (
        <ReimbursementCard draft={decision.reimbursementDraft} auto={isNone} />
      )}
    </section>
  );
}

function ReimbursementCard({
  draft,
  auto,
}: {
  draft: NonNullable<Decision["reimbursementDraft"]>;
  auto: boolean;
}) {
  const [submitted, setSubmitted] = useState(false);
  return (
    <div className="mj-rise rounded-3xl border border-stone-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <ReceiptText className="h-4.5 w-4.5 text-stone-500" strokeWidth={2} />
        <h3 className="text-sm font-semibold text-stone-900">报销预填</h3>
        <span className="ml-auto text-xs text-stone-400">
          {auto ? "便民自动预填" : "按现行规则归并"}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-stone-500">
        <span>就诊号 {draft.visitNo}</span>
        <span>{draft.insuranceType}</span>
      </div>
      <table className="mt-3 w-full text-sm">
        <tbody>
          {draft.items.map((it) => (
            <tr key={it.code} className="border-t border-stone-100">
              <td className="py-2 text-stone-700">{it.name}</td>
              <td className="py-2 text-xs text-stone-400">{it.code}</td>
              <td className="tnum py-2 text-right text-stone-700">¥{it.amount.toLocaleString()}</td>
            </tr>
          ))}
          <tr className="border-t border-stone-200">
            <td className="py-2 font-medium text-stone-900">合计</td>
            <td />
            <td className="tnum py-2 text-right font-semibold text-stone-900">
              ¥{draft.total.toLocaleString()}
            </td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 text-xs text-stone-400">{draft.note}</p>
      <button
        onClick={() => {
          setSubmitted(true);
          toast.success("报销已确认提交(演示)");
        }}
        disabled={submitted}
        className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-60"
      >
        {submitted ? <CircleCheck className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        {submitted ? "已提交报销" : "确认报销"}
      </button>
    </div>
  );
}
