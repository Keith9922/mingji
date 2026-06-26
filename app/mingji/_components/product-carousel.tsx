"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ShieldAlert,
  ScanLine,
  HeartPulse,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

const SLIDES = [
  { node: <DoctorPreview />, title: "医生端 · 主动提醒工作台", desc: "助手按风险预扫筛出需复核的参保人,实时观看 AI 研判,一键处置 + 报销预填。", href: "/mingji/doctor", cta: "进入医生工作台" },
  { node: <PatientPreview />, title: "患者端 · 医保 Skill", desc: "说一句话,医保 Skill 用大白话陪你聊医保;可一键装进你自己的 agent。", href: "/mingji/patient", cta: "体验医保 Skill" },
  { node: <AdminPreview />, title: "监管中台 · 异常线索一屏掌握", desc: "从个案研判到全局画像,回流 / 冒名 / 配伍等风险按等级汇总,辅助基金监管。", href: "/mingji/admin", cta: "进入监管中台" },
];

export function ProductCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((n: number) => setI((n + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((p) => (p + 1) % SLIDES.length), 4800);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative">
        {/* 柔光 */}
        <div aria-hidden className="pointer-events-none absolute -inset-x-8 -top-8 bottom-6 -z-10">
          <div className="mx-auto h-56 w-[64%] rounded-[50%] bg-emerald-200/45 blur-3xl" />
        </div>

        {/* 舞台 */}
        <div className="relative h-[372px] sm:h-[348px]">
          {SLIDES.map((s, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 transition-opacity duration-500 ${
                idx === i ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {s.node}
            </div>
          ))}

          {/* 箭头 */}
          <button
            onClick={() => go(i - 1)}
            aria-label="上一张"
            className="absolute -left-3 top-1/2 hidden -translate-y-1/2 place-items-center rounded-full border border-stone-200 bg-white/90 p-2 text-stone-500 shadow-sm transition-colors hover:text-stone-800 sm:grid"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => go(i + 1)}
            aria-label="下一张"
            className="absolute -right-3 top-1/2 hidden -translate-y-1/2 place-items-center rounded-full border border-stone-200 bg-white/90 p-2 text-stone-500 shadow-sm transition-colors hover:text-stone-800 sm:grid"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 文案 + 圆点 */}
      <div className="mt-5 text-center">
        <div className="text-sm font-semibold text-stone-800">{SLIDES[i].title}</div>
        <p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed text-stone-500">{SLIDES[i].desc}</p>
        <Link
          href={SLIDES[i].href}
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 transition-colors hover:text-emerald-800"
        >
          {SLIDES[i].cta}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => go(idx)}
              aria-label={`第 ${idx + 1} 张`}
              className={`h-1.5 rounded-full transition-all ${
                idx === i ? "w-5 bg-emerald-500" : "w-1.5 bg-stone-300 hover:bg-stone-400"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 窗口外壳 ---------- */
function Window({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mj-shadow mx-auto h-full max-w-3xl overflow-hidden rounded-3xl border border-stone-200/80 bg-white">
      <div className="flex items-center gap-2 border-b border-stone-200/70 bg-stone-50/70 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
        <span className="ml-3 inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] text-stone-400">
          <ScanLine className="h-3 w-3" />
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

/* ---------- 医生端 ---------- */
function DoctorPreview() {
  return (
    <Window title="明济 · 医生工作台">
      <div className="grid grid-cols-1 sm:grid-cols-[36%_1fr]">
        <div className="border-stone-200/70 p-4 sm:border-r">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">待复核</span>
            <span className="rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-600">3 待处理</span>
          </div>
          <div className="space-y-2">
            <MiniRow name="张建国" meta="58岁 · 糖尿病" dot="bg-red-500" tag="高危 · 囤药" active />
            <MiniRow name="李伟" meta="45岁 · 上感" dot="bg-red-500" tag="高危 · 禁忌" />
            <MiniRow name="王秀兰" meta="67岁 · 高血压" dot="bg-amber-500" tag="复查超期" />
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-stone-800">张建国</span>
            <span className="text-[11px] text-stone-400">男 · 58岁 · 市保职工</span>
          </div>
          <div className="mt-3 rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
              <Sparkles className="h-3 w-3" />
              AI 综合研判 · MiniMax-M3 实时生成
            </div>
            <p className="mt-2 text-[13px] font-semibold leading-relaxed text-stone-800">
              疑似囤药 / 转卖:2 个月内跨 4 家药店购入 12 盒二甲双胍,远超合理用量。
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-[10px] text-stone-400">置信度</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100">
                <div className="h-full w-[92%] rounded-full bg-red-400" />
              </div>
              <span className="tnum text-[11px] font-semibold text-stone-700">92%</span>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            强提醒 · 建议医生复核并暂缓出药
          </div>
        </div>
      </div>
    </Window>
  );
}

/* ---------- 患者端 ---------- */
function PatientPreview() {
  return (
    <Window title="医保 Skill">
      <div className="p-4 sm:p-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-rose-100 text-rose-600">
            <HeartPulse className="h-4.5 w-4.5" strokeWidth={2} />
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-stone-800">医保 Skill</span>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-2.5">
          <div className="flex justify-end">
            <div className="rounded-2xl rounded-tr-sm bg-rose-500 px-3.5 py-2 text-[12px] text-white">我需要复查吗?</div>
          </div>
          <div className="flex items-start gap-2">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-600">
              <HeartPulse className="h-3 w-3" />
            </span>
            <div className="rounded-2xl rounded-tl-sm border border-stone-200 bg-white px-3.5 py-2.5">
              <p className="text-[12px] leading-relaxed text-stone-700">
                阿姨,血压药吃着是好事,但光吃不查也不行。您那盒氨氯地平用了几个月了,建议这两天去量个血压、让医生看看要不要调药。带上医保卡和药盒就行,别拖,趁早查心里踏实。
              </p>
              <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-stone-400">
                <Sparkles className="h-2.5 w-2.5" />
                MiniMax-M3
              </span>
            </div>
          </div>
        </div>
      </div>
    </Window>
  );
}

/* ---------- 监管中台 ---------- */
function AdminPreview() {
  return (
    <Window title="明济 · 监管中台">
      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-3 gap-2.5">
          <Stat label="今日研判" value="1,284" sub="参保人次" />
          <Stat label="命中异常" value="37" sub="待人工复核" tone="amber" />
          <Stat label="疑似挽回" value="¥86万" sub="基金风险敞口" tone="emerald" />
        </div>
        <div className="mt-3 rounded-2xl border border-stone-200/70 p-3">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-stone-500">
            <TrendingUp className="h-3 w-3 text-emerald-600" />
            高优先级线索
          </div>
          <div className="space-y-1.5">
            <AdminRow risk="回流 / 转卖" who="张** · 市保职工" level="高危" tone="red" />
            <AdminRow risk="冒名 / 代购" who="李** · 省保职工" level="高危" tone="red" />
            <AdminRow risk="配伍风险" who="赵** · 省保居民" level="中" tone="amber" />
          </div>
        </div>
      </div>
    </Window>
  );
}

/* ---------- 小件 ---------- */
function MiniRow({
  name,
  meta,
  dot,
  tag,
  active,
}: {
  name: string;
  meta: string;
  dot: string;
  tag: string;
  active?: boolean;
}) {
  return (
    <div className={`rounded-2xl border px-2.5 py-2 ${active ? "border-stone-300 bg-stone-50" : "border-stone-200/70 bg-white"}`}>
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-stone-800">{name}</span>
        <span className="text-[10px] text-stone-400">{meta}</span>
      </div>
      <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-stone-500">
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        {tag}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone?: "amber" | "emerald";
}) {
  const v = tone === "amber" ? "text-amber-600" : tone === "emerald" ? "text-emerald-600" : "text-stone-800";
  return (
    <div className="rounded-2xl border border-stone-200/70 bg-white p-3">
      <div className="text-[10px] text-stone-400">{label}</div>
      <div className={`tnum mt-0.5 text-lg font-semibold ${v}`}>{value}</div>
      <div className="text-[10px] text-stone-400">{sub}</div>
    </div>
  );
}

function AdminRow({
  risk,
  who,
  level,
  tone,
}: {
  risk: string;
  who: string;
  level: string;
  tone: "red" | "amber";
}) {
  const c = tone === "red" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-700";
  return (
    <div className="flex items-center justify-between rounded-xl bg-stone-50/70 px-2.5 py-1.5">
      <div className="flex items-center gap-2">
        <span className="text-[12px] font-medium text-stone-700">{risk}</span>
        <span className="text-[10px] text-stone-400">{who}</span>
      </div>
      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${c}`}>{level}</span>
    </div>
  );
}
