import Link from "next/link";
import type { ReactNode } from "react";
import {
  Stethoscope,
  HeartPulse,
  ArrowRight,
  Sparkles,
  Brain,
  MessageCircle,
  ShieldCheck,
  Database,
  Lock,
  Gauge,
} from "lucide-react";
import { MingjiLogo } from "./_components/logo";
import { ProductCarousel } from "./_components/product-carousel";

const HIGHLIGHTS = [
  {
    icon: <Brain className="h-5 w-5" strokeWidth={1.75} />,
    title: "规则写不出的整体判断",
    desc: "跨时间、跨药店、跟诊断对不对得上的综合推理,规则穷举不出来,只有 AI 做得到。",
  },
  {
    icon: <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />,
    title: "可核实的证据链",
    desc: "每个疑点都给逐条依据与置信度,医生看得懂、能复核,患者也驳得了,审核工作量直接砍下来。",
  },
  {
    icon: <MessageCircle className="h-5 w-5" strokeWidth={1.75} />,
    title: "把专业判断翻成大白话",
    desc: "私人化的用药解读与医患对齐,过去是专家特权,如今对每个普通人都触手可及。",
  },
  {
    icon: <Sparkles className="h-5 w-5" strokeWidth={1.75} />,
    title: "会规划、会行动、会进化",
    desc: "从判断接到处置与代办,自动预填报销;还能从新案例里沉淀出新规则,越用越准。",
  },
];

export default function MingjiHome() {
  return (
    <main className="relative mx-auto max-w-5xl px-6">
      {/* 顶部品牌行 */}
      <header className="mj-rise flex items-center justify-between gap-3 pt-8">
        <div className="flex items-center gap-2.5">
          <MingjiLogo size={38} />
          <div className="mj-display text-lg font-semibold text-stone-800">明济</div>
        </div>
        <nav className="hidden items-center gap-1 sm:flex">
          <Link
            href="/mingji/guide"
            className="rounded-full px-3.5 py-1.5 text-sm font-medium text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800"
          >
            使用指南
          </Link>
          <Link
            href="/mingji/doctor"
            className="rounded-full px-3.5 py-1.5 text-sm font-medium text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800"
          >
            医生工作台
          </Link>
          <Link
            href="/mingji/patient"
            className="rounded-full px-3.5 py-1.5 text-sm font-medium text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800"
          >
            患者端 · 医保 Skill
          </Link>
          <Link
            href="/mingji/admin"
            className="rounded-full px-3.5 py-1.5 text-sm font-medium text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800"
          >
            监管中台
          </Link>
        </nav>
      </header>

      {/* 英雄区 */}
      <section className="relative mx-auto max-w-3xl pt-16 text-center sm:pt-20">
        <div
          className="mj-rise inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-stone-600"
          style={{ animationDelay: "40ms" }}
        >
          <span className="mj-beat h-1.5 w-1.5 rounded-full bg-emerald-500" />
          MiniMax-M3 实时驱动 · 循证研判式医保经办
        </div>

        <h1
          className="mj-display mj-rise mt-6 text-[2.1rem] font-bold leading-[1.2] tracking-tight text-stone-900 sm:text-[3rem]"
          style={{ animationDelay: "90ms" }}
        >
          让每一分救命钱、
          <br />
          每一次用药,
          <br />都<span className="text-emerald-600">明明白白</span>。
        </h1>

        <p
          className="mj-rise mx-auto mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg"
          style={{ animationDelay: "150ms" }}
        >
          给医生和患者的医保 AI 助手:以「你买了什么药」为线索,自动研判用药是否合理——异常推给医生一键处置、自动预填报销,正常便民放行。
        </p>

        <div className="mj-rise mt-8 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "210ms" }}>
          <Link
            href="/mingji/doctor"
            className="group inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(16,163,127,.8)] transition-all hover:-translate-y-0.5 hover:bg-emerald-700"
          >
            <Stethoscope className="h-4 w-4" strokeWidth={2} />
            进入医生工作台
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/mingji/patient"
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/70 px-6 py-3 text-sm font-semibold text-stone-700 transition-all hover:-translate-y-0.5 hover:border-stone-400"
          >
            <HeartPulse className="h-4 w-4 text-rose-500" strokeWidth={2} />
            体验医保 Skill
          </Link>
        </div>

        <p className="mj-rise mt-6 text-xs text-stone-400" style={{ animationDelay: "270ms" }}>
          6 类风险研判 · 三端协同 · 真实 MiniMax-M3 驱动 · 数据为合成 mock
        </p>
      </section>

      {/* 给谁用 · 一句话三端 */}
      <section
        className="mj-rise mx-auto mt-10 grid max-w-4xl gap-3 sm:grid-cols-3"
        style={{ animationDelay: "300ms" }}
      >
        <RoleLine
          tone="emerald"
          icon={<Stethoscope className="h-4 w-4" />}
          who="医生"
          what="AI 替你预筛、一键处置,报销自动预填"
        />
        <RoleLine
          tone="rose"
          icon={<HeartPulse className="h-4 w-4" />}
          who="患者"
          what="一句话问医保:能不能报、要不要复查、用药有没有问题"
        />
        <RoleLine
          tone="stone"
          icon={<Gauge className="h-4 w-4" />}
          who="监管 · 彩蛋"
          what="同一次研判,顺带产出异常用药线索"
        />
      </section>

      {/* 三端产品轮播 */}
      <section className="mj-rise relative mt-14 sm:mt-16" style={{ animationDelay: "320ms" }}>
        <ProductCarousel />
      </section>

      {/* 一脑两端 · 流程带 */}
      <section className="mt-16 sm:mt-20">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-4 text-center">
          {[
            { k: "购药留痕", n: "你买的药留下记录" },
            { k: "一脑研判", n: "AI 判断合不合理" },
            { k: "分级触达", n: "异常找医生 / 正常放行" },
            { k: "对齐患者", n: "用大白话告诉你" },
          ].map((s, i, arr) => (
            <span key={s.k} className="inline-flex items-center gap-3">
              <span className="inline-flex flex-col items-center leading-tight">
                <span className="text-sm font-medium text-stone-700">{s.k}</span>
                <span className="mt-0.5 text-[11px] text-stone-400">{s.n}</span>
              </span>
              {i < arr.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-stone-300" />}
            </span>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-stone-400">
          一个研判大脑,一头连医生、一头连患者,顺带给基金监管线索——这就是「一脑两端」。
        </p>
      </section>

      {/* 亮点 */}
      <section className="mt-16 border-t border-stone-200/70 pt-12">
        <h2 className="mj-display text-center text-xl font-semibold text-stone-800">为什么是 AI:规则做不了的事</h2>
        <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((h) => (
            <Point key={h.title} icon={h.icon} title={h.title} desc={h.desc} />
          ))}
        </div>
      </section>

      {/* 数据来源与安全合规 */}
      <section className="mt-16 rounded-3xl border border-stone-200/70 bg-white/60 p-7 sm:p-9">
        <h2 className="mj-display text-xl font-semibold text-stone-800">数据从哪来 · 怎么保安全</h2>
        <div className="mt-6 grid gap-7 sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-2 text-[15px] font-semibold text-stone-800">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <Database className="h-4 w-4" />
              </span>
              数据来源
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
              以参保人授权的医保结算 / 购药数据为锚(可经支付宝医疗保障等渠道接入),叠加医疗机构诊疗、检验、药品追溯码等多源数据交叉验证,补上医保侧看不到的临床上下文,形成完整的纵向用药画像。
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-[15px] font-semibold text-stone-800">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <Lock className="h-4 w-4" />
              </span>
              安全与合规
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
              数据全程由患者本人授权,高敏字段脱敏 / 最小化采集;不碰关系网、不采集越权数据;AI 只辅助研判、不做自动处罚,关键处置由医生人工确认。一切合理、合法、合规。
            </p>
          </div>
        </div>
        <p className="mt-6 border-t border-stone-200/70 pt-4 text-xs text-stone-400">
          说明:本演示全部为合成 mock 数据(ICD / 医保类型取自真实词表,姓名虚构);真实接入需医保 / 平台方授权与对接。
        </p>
      </section>

      {/* 怎么用 · 三端入口 */}
      <section className="mt-14 grid gap-4 sm:grid-cols-3">
        <UseBlock
          href="/mingji/doctor"
          tone="emerald"
          icon={<Stethoscope className="h-4 w-4" />}
          title="医生工作台"
          desc="有需要复核的参保人时主动推送提醒;一键确认处置,报销自动预填。"
        />
        <UseBlock
          href="/mingji/patient"
          tone="rose"
          icon={<HeartPulse className="h-4 w-4" />}
          title="患者端 · 医保 Skill"
          desc="给个人智能体装上「医保 Skill」,一句话就能问能办;医生处置后第一时间用大白话告诉你。"
        />
        <UseBlock
          href="/mingji/admin"
          tone="stone"
          icon={<Gauge className="h-4 w-4" />}
          title="监管中台 · 彩蛋"
          desc="同一个研判大脑的副产物:把个人层面异常用药线索汇总给基金监管参考,只给线索不处罚。"
        />
      </section>

      <footer className="mt-16 flex items-center gap-2.5 border-t border-stone-200/70 py-8 text-xs text-stone-400">
        <MingjiLogo size={22} />
        明济 · 循证研判式医保经办智能体 · 由 MiniMax-M3 实时驱动
      </footer>
    </main>
  );
}

function Point({ icon, title, desc }: { icon: ReactNode; title: string; desc: string }) {
  return (
    <div>
      <span className="text-emerald-600">{icon}</span>
      <h3 className="mt-3 text-[15px] font-semibold text-stone-800">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{desc}</p>
    </div>
  );
}

function UseBlock({
  href,
  tone,
  icon,
  title,
  desc,
}: {
  href: string;
  tone: "emerald" | "rose" | "stone";
  icon: ReactNode;
  title: string;
  desc: string;
}) {
  const accent =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-600"
      : tone === "rose"
        ? "bg-rose-50 text-rose-500"
        : "bg-stone-100 text-stone-600";
  return (
    <Link
      href={href}
      className="group rounded-3xl border border-stone-200/70 bg-white/70 p-6 transition-colors hover:border-stone-300"
    >
      <div className="flex items-center gap-2 text-[15px] font-semibold text-stone-800">
        <span className={`grid h-8 w-8 place-items-center rounded-xl ${accent}`}>{icon}</span>
        {title}
        <ArrowRight className="ml-auto h-4 w-4 text-stone-300 transition-transform group-hover:translate-x-0.5" />
      </div>
      <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{desc}</p>
    </Link>
  );
}

function RoleLine({
  tone,
  icon,
  who,
  what,
}: {
  tone: "emerald" | "rose" | "stone";
  icon: ReactNode;
  who: string;
  what: string;
}) {
  const accent =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-600"
      : tone === "rose"
        ? "bg-rose-50 text-rose-500"
        : "bg-stone-100 text-stone-600";
  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-stone-200/70 bg-white/60 p-3.5 text-left">
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${accent}`}>{icon}</span>
      <div>
        <div className="text-sm font-semibold text-stone-800">{who}</div>
        <div className="mt-0.5 text-xs leading-relaxed text-stone-600">{what}</div>
      </div>
    </div>
  );
}
