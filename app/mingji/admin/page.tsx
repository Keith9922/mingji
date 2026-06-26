import { TopBar } from "../_components/top-bar";
import { buildAdminBoard } from "@/lib/mingji/board";
import { RISK_CN } from "@/lib/mingji/labels";
import { LeadList } from "./lead-list";
import { Gauge, Ban, ScanSearch, Sparkles } from "lucide-react";

export const metadata = {
  title: "明济 · 监管中台(彩蛋)",
  description:
    "一脑两端的监管出口:同一次研判顺带产出个人层面异常用药线索,供基金监管参考,只给线索不做处罚。",
};

type Tone = "stone" | "red" | "amber" | "emerald";

export default function AdminPage() {
  const board = buildAdminBoard();
  const { kpi, dist } = board;
  const maxDist = Math.max(1, ...dist.map((d) => d.count));

  return (
    <div className="min-h-dvh">
      <TopBar active="admin" />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {/* 彩蛋定位 */}
        <header className="mj-rise rounded-3xl border border-stone-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-stone-900 text-white">
              <Gauge className="h-4.5 w-4.5" strokeWidth={2} />
            </span>
            <h1 className="mj-display text-lg font-semibold text-stone-900">监管中台</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
              <Sparkles className="h-3 w-3" />
              一脑两端 · 副产物
            </span>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600">
            主角是<span className="font-medium text-stone-800">经办服务</span>;这里只是同一个研判大脑顺带把
            <span className="font-medium text-stone-800">个人层面的异常用药线索</span>汇总给基金监管参考——
            和医生端看到的是<span className="font-medium text-emerald-700">同一份研判结果</span>(同一引擎),
            只给线索、定性靠人、不做自动处罚。
          </p>
        </header>

        {/* KPI */}
        <section className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="本样本研判" value={`${kpi.sampleSize}`} sub="例(合成 mock)" tone="stone" />
          <Stat label="监管异常线索" value={`${kpi.abnormal}`} sub="条 · 待人工核实" tone="red" />
          <Stat
            label="疑似基金敞口"
            value={`¥${kpi.exposure.toLocaleString()}`}
            sub="样本真实报销额合计"
            tone="amber"
          />
          <Stat
            label="便民放行 / 患者提醒"
            value={`${kpi.passed} / ${kpi.followUp}`}
            sub="例 · 防乱用 ≠ 不便民"
            tone="emerald"
          />
        </section>

        {/* 主体 */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
          <section className="min-w-0">
            <div className="mb-2 flex items-center gap-2 px-1">
              <ScanSearch className="h-4 w-4 text-stone-500" strokeWidth={2} />
              <h2 className="text-sm font-semibold text-stone-900">高优先级异常线索</h2>
              <span className="ml-auto text-xs text-stone-400">点开看证据链 · 脱敏展示</span>
            </div>
            <LeadList leads={board.leads} />
          </section>

          <aside className="flex flex-col gap-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-4">
              <h3 className="text-sm font-semibold text-stone-900">风险类型分布</h3>
              <div className="mt-3 space-y-2.5">
                {dist.map((d) => (
                  <div key={d.riskType}>
                    <div className="flex items-center justify-between text-xs text-stone-600">
                      <span>{RISK_CN[d.riskType]}</span>
                      <span className="tnum text-stone-400">{d.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-stone-700"
                        style={{ width: `${(d.count / maxDist) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-stone-400">
                仅反映个人层面异常用药线索,不构成对任何群体的画像。
              </p>
            </div>

            <BoundaryCard />
          </aside>
        </div>

        <footer className="mt-8 border-t border-stone-200/70 pt-4 text-xs text-stone-400">
          数据口径:研判基准日 {board.asOf};全部为合成 mock(姓名虚构、脱敏展示)。真实接入需医保 / 平台方授权对接。
        </footer>
      </main>
    </div>
  );
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: Tone }) {
  const toneCls: Record<Tone, string> = {
    stone: "text-stone-900",
    red: "text-red-600",
    amber: "text-amber-600",
    emerald: "text-emerald-600",
  };
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-3.5">
      <div className="text-xs text-stone-500">{label}</div>
      <div className={`tnum mt-1 text-2xl font-bold ${toneCls[tone]}`}>{value}</div>
      <div className="mt-0.5 text-[11px] text-stone-400">{sub}</div>
    </div>
  );
}

function BoundaryCard() {
  const items = [
    "不做职业骗保团伙识别(医保局职责)",
    "不构建关系网、不做群体画像",
    "不拿异地 / IP 当判定依据",
    "不改报销政策、不做自动处罚",
  ];
  return (
    <div className="rounded-3xl border border-stone-200 bg-stone-50/70 p-4">
      <div className="flex items-center gap-2">
        <Ban className="h-4 w-4 text-stone-500" strokeWidth={2} />
        <h3 className="text-sm font-semibold text-stone-900">边界 · 不做什么</h3>
      </div>
      <ul className="mt-2.5 space-y-1.5">
        {items.map((t) => (
          <li key={t} className="flex gap-1.5 text-xs leading-relaxed text-stone-500">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-stone-400" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2.5 border-t border-stone-200/70 pt-2 text-[11px] leading-relaxed text-stone-400">
        监管线索是副产物,全程患者授权接入;定性靠人,不让医生当警察。
      </p>
    </div>
  );
}
