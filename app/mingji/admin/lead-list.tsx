"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Stethoscope, FileSearch } from "lucide-react";
import type { AdminLead } from "@/lib/mingji/board";
import type { Severity } from "@/lib/mingji/types";
import { RISK_CN } from "@/lib/mingji/labels";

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
  return sev === "high" ? "高危" : sev === "medium" ? "关注" : sev === "low" ? "提示" : "—";
}

export function LeadList({ leads }: { leads: AdminLead[] }) {
  const [openId, setOpenId] = useState<string | null>(leads[0]?.patientId ?? null);
  if (leads.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-stone-300 bg-white/60 p-8 text-center text-sm text-stone-500">
        本样本未产生需要监管关注的异常用药线索。
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2.5">
      {leads.map((l) => (
        <LeadRow
          key={l.patientId}
          lead={l}
          open={openId === l.patientId}
          onToggle={() => setOpenId(openId === l.patientId ? null : l.patientId)}
        />
      ))}
    </div>
  );
}

function LeadRow({
  lead,
  open,
  onToggle,
}: {
  lead: AdminLead;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
        open ? "border-stone-300" : "border-stone-200"
      }`}
    >
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-stone-50"
      >
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold ${sevChip(
            lead.severity,
          )}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${sevDot(lead.severity)}`} />
          {RISK_CN[lead.riskType]}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-stone-900">{lead.maskedName}</span>
            <span className="text-xs text-stone-400">
              {lead.sex === "male" ? "男" : "女"} · {lead.age}岁 · {lead.insuranceType}
            </span>
          </div>
          <div className="mt-0.5 truncate text-xs text-stone-500">
            {lead.primaryCondition} · {lead.topEvidence}
          </div>
        </div>
        <div className="hidden shrink-0 text-right sm:block">
          <div className="text-[11px] text-stone-400">疑似敞口</div>
          <div className="tnum text-sm font-semibold text-stone-700">
            ¥{lead.exposure.toLocaleString()}
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-stone-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="border-t border-stone-100 bg-stone-50/50 px-4 py-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-400">
            <FileSearch className="h-3.5 w-3.5" />
            同一研判大脑产出 · 规则层硬信号({lead.signalCount})
          </div>
          <div className="mt-2 space-y-2">
            {lead.hits.map((h, i) => (
              <div key={`${h.ruleId}-${i}`} className={`rounded-xl border p-2.5 ${sevChip(h.severity)}`}>
                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${sevDot(h.severity)}`} />
                  <span className="text-xs font-semibold">{h.title}</span>
                  <span className="ml-auto text-[10px] opacity-70">{sevCN(h.severity)}</span>
                </div>
                <ul className="mt-1.5 space-y-0.5">
                  {h.evidence.map((line, j) => (
                    <li key={j} className="flex gap-1.5 text-[11px] text-stone-600">
                      <span className="select-none text-stone-300">·</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-stone-400">
            <span>线索仅供基金监管参考 · 定性靠人,不做自动处罚</span>
            <Link
              href="/mingji/doctor"
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition-colors hover:border-emerald-300 hover:text-emerald-700"
            >
              <Stethoscope className="h-3.5 w-3.5" />
              在医生工作台跑完整 AI 研判 →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
