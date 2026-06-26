import Link from "next/link";
import type { ReactNode } from "react";
import {
  Stethoscope,
  HeartPulse,
  ShieldCheck,
  Download,
  Route,
  ArrowRight,
  ArrowLeft,
  Eye,
} from "lucide-react";
import { MingjiLogo } from "../_components/logo";

export const metadata = {
  title: "明济 · 使用指南",
  description: "怎么用、重点看什么 —— 医生端 / 医保 Skill / 监管中台 一次说清。",
};

export default function GuidePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 pb-16">
      {/* 头部 */}
      <header className="mj-rise flex items-center justify-between gap-3 pt-8">
        <Link href="/mingji" className="flex items-center gap-2.5">
          <MingjiLogo size={34} />
          <span className="mj-display text-base font-semibold text-stone-800">明济</span>
          <span className="text-xs text-stone-400">· 使用指南</span>
        </Link>
        <Link
          href="/mingji"
          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>
      </header>

      {/* 引言 */}
      <section className="mj-rise pt-12" style={{ animationDelay: "60ms" }}>
        <h1 className="mj-display text-3xl font-bold tracking-tight text-stone-900">
          怎么用 · 重点看什么
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-stone-600">
          明济用一个「研判大脑」串起三端:医生主动收提醒、一键处置;患者用「医保 Skill」大白话问医保;监管侧一屏掌握异常线索。
          下面按端说清每一步怎么操作、以及最该留意的亮点。所有研判都由真实 MiniMax-M3 实时驱动,数据为合成 mock。
        </p>
      </section>

      {/* 医生端 */}
      <GuideSection
        icon={<Stethoscope className="h-5 w-5" strokeWidth={1.9} />}
        title="医生工作台"
        href="/mingji/doctor"
        hrefLabel="去医生端"
        steps={[
          "左侧「待复核」是助手按风险预扫、自动排好序的参保人(高危红、提示黄、正常绿)。点开一位。",
          "点「开始研判」,看 AI 实时研判:规则层先逐条亮出硬信号,再由 AI 做综合判断。",
          "看「AI 综合研判」:一句话结论 + 置信度 + 逐条证据链;下面是分级决策。",
          "点「一键确认处置」——处置被记录,报销自动按现行规则预填;结果会同步到患者端。",
        ]}
        look="主打看「张建国(高危·囤药)」:规则只抓到孤立的「复购过频/超量」信号,AI 把它们串成「疑似回流转卖」并给 92% 置信度 + 证据链——这就是「规则看到点、AI 看到面」。再对比「孙丽(正常)」→ 便民放行;「赵桂芳(配伍)」→ AI 不误报、判为用药安全告警。研判完成后底部还有「明济·自进化」,可把个案蒸馏成新规则入库。"
      />

      {/* 患者端 */}
      <GuideSection
        icon={<HeartPulse className="h-5 w-5 text-rose-500" strokeWidth={1.9} />}
        title="患者端 · 医保 Skill"
        href="/mingji/patient"
        hrefLabel="去患者端"
        steps={[
          "顶部选一个身份(模拟登录,代表「装了医保 Skill 的个人智能体」)。",
          "医保 Skill 会自动用大白话讲你的用药与报销情况;你也可以点建议问题或自己输入。",
          "试着问「我需要复查吗」「这个药还能报吗」「用药有没有问题」——回复是 MiniMax 实时生成。",
          "页面底部「把医保 Skill 装进你的 agent」:复制那句话,丢给你自己的 AI 助手,它就能下载这个 Skill。",
        ]}
        look="选「张建国」:看医保 Skill 如何把「囤药」用大白话讲清、并引导去找医生确认。若你刚在医生端处置过他,这里会显示「医生已处置」——这就是医患闭环。再选「王秀兰」看复查提醒。"
      />

      {/* 监管中台 */}
      <GuideSection
        icon={<ShieldCheck className="h-5 w-5" strokeWidth={1.9} />}
        title="监管中台(首页轮播预览)"
        href="/mingji"
        hrefLabel="回首页看轮播"
        steps={[
          "在首页中间的产品轮播里,切到第三张「明济·监管中台」。",
          "上方三个指标:今日研判量 / 命中异常数 / 疑似挽回的基金敞口。",
          "下方「高优先级线索」:回流·冒名·配伍等异常按风险等级一屏汇总。",
        ]}
        look="这是「一脑两端」里监管侧的样子:同一个研判大脑,顺带把个案沉淀成全局画像。目前是可视化预览(愿景),真实接入需医保平台方授权对接。"
      />

      {/* Skill 安装 */}
      <section className="mt-12 rounded-3xl border border-emerald-200/70 bg-emerald-50/40 p-6 sm:p-7">
        <div className="flex items-center gap-2 text-[15px] font-semibold text-stone-800">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-emerald-600">
            <Download className="h-4 w-4" />
          </span>
          把医保 Skill 装进你自己的 agent
        </div>
        <ol className="mt-3 space-y-1.5 text-sm leading-relaxed text-stone-600">
          <li>1. 打开「医保 Skill」页,底部「把医保 Skill 装进你的 agent」处复制那句安装指令。</li>
          <li>2. 把它丢给你常用的 AI 助手(豆包 / Kimi / ChatGPT 等)。</li>
          <li>3. 助手会从公网下载 SKILL.md 并装上,之后就能自动帮你盯用药、排复查、讲报销。</li>
        </ol>
      </section>

      {/* 推荐 Demo 路线 */}
      <section className="mt-8 rounded-3xl border border-stone-200/70 bg-white/70 p-6 sm:p-7">
        <div className="flex items-center gap-2 text-[15px] font-semibold text-stone-800">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-stone-100 text-stone-600">
            <Route className="h-4 w-4" />
          </span>
          推荐演示路线(约 3 分钟)
        </div>
        <ol className="mt-3 space-y-2 text-sm leading-relaxed text-stone-600">
          <li className="flex gap-2.5">
            <Num n={1} />
            首页扫一眼三端轮播,感受「一脑两端 + 监管」的全貌。
          </li>
          <li className="flex gap-2.5">
            <Num n={2} />
            进医生端,研判「张建国」——讲清「规则没串起来、AI 串成回流转卖」这个反差,再「一键确认处置」。
          </li>
          <li className="flex gap-2.5">
            <Num n={3} />
            进患者端,同样选「张建国」——医保 Skill 用大白话解释,并显示「医生已处置」,闭环完成。
          </li>
          <li className="flex gap-2.5">
            <Num n={4} />
            在患者端复制 Skill 安装句,演示「一句话把医保能力装进个人 agent」。
          </li>
        </ol>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/mingji/doctor"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            从医生端开始
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/mingji/patient"
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:border-stone-400"
          >
            体验医保 Skill
          </Link>
        </div>
      </section>

      <footer className="mt-14 border-t border-stone-200/70 pt-6 text-xs text-stone-400">
        明济 · 循证研判式医保经办智能体 · 由 MiniMax-M3 实时驱动 · 演示数据为合成 mock
      </footer>
    </main>
  );
}

function GuideSection({
  icon,
  title,
  href,
  hrefLabel,
  steps,
  look,
}: {
  icon: ReactNode;
  title: string;
  href: string;
  hrefLabel: string;
  steps: string[];
  look: string;
}) {
  return (
    <section className="mt-12 border-t border-stone-200/70 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="mj-display flex items-center gap-2.5 text-xl font-semibold text-stone-800">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">{icon}</span>
          {title}
        </h2>
        <Link
          href={href}
          className="inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition-colors hover:border-stone-400"
        >
          {hrefLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-5">
        <div className="text-[13px] font-semibold text-stone-400">怎么用</div>
        <ol className="mt-2.5 space-y-2.5">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed text-stone-600">
              <Num n={i + 1} />
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5 rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4">
        <div className="flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700">
          <Eye className="h-3.5 w-3.5" />
          重点看什么
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{look}</p>
      </div>
    </section>
  );
}

function Num({ n }: { n: number }) {
  return (
    <span className="tnum mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-[11px] font-semibold text-emerald-700">
      {n}
    </span>
  );
}
