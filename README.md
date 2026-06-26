# 明济 · 循证研判式医保经办智能体

> 模法学院 S4 · 医保智能体专场 ｜ **赛道三:医保经办服务领域**

**一句话定位:** 以「购药行为」为锚,用 AI 研判用药是否合理,把医保经办从「被动问答」升级为「**主动研判式服务**」。一脑两端,既帮医生与患者把事办明白,又顺带为基金监管提供异常线索。

**在线体验:** http://111.228.10.194/mingji （演示数据为合成 mock）

---

## 三端(均为真实可点页面)

| 端 | 路由 | 做什么 |
|---|---|---|
| 医生工作台 | `/mingji/doctor` | 风险预扫排序 → 流式 AI 研判 + 证据链 → 一键确认处置 + 报销自动预填 |
| 患者「医保 Skill」 | `/mingji/patient` | 大白话问医保、读取医生处置对齐;一句话装进任意个人智能体 |
| 监管中台(彩蛋) | `/mingji/admin` | 同一次研判的副产物:异常用药线索 + 证据链溯源 + 边界 |

## 为什么必须是 AI(规则做不了的事)
能用规则的坚决用规则(超量/性别/复购/配伍等确定性硬信号);只有「跨时间 + 跨药店 + 对症」的整体研判、把专业判断翻成大白话的信息对齐,才交给 LLM。**规则层(`lib/mingji/rules.ts`,纯函数)与 LLM 层(`lib/mingji/researcher.ts`,JSON 强约束证据链)分开写**,是工程成熟度,也是「为什么需要 AI」的答案。

## 技术栈
- Next.js 16(App Router)+ React 19 + TypeScript(strict)+ Tailwind v4
- LLM:MiniMax-M3(Anthropic Messages 兼容接口),适配器 `lib/mingji/llm.ts` 单点隔离
- 流式:NDJSON over fetch streaming(规则一条条亮、AI 证据一条条冒)
- 数据:内存态合成 mock,领域模型对齐 FHIR R4(真实 ICD-10 / ICD-9-CM-3 / LOINC 编码)

## 本地运行
```bash
pnpm install
echo "MINIMAX_API_KEY=你的key" > .env.local   # 不配也能跑:自动降级为规则汇总
pnpm dev   # 打开 http://localhost:3000/mingji
```

## 目录结构
```
app/mingji/        三端页面 + 落地页 + 使用指南
app/api/mingji/    research(流式研判) / agent(患者对话) / alerts / confirm / patients
lib/mingji/        engine 研判编排 · rules 规则层 · researcher LLM层 · decision 分级决策
                   board 监管聚合 · agent 患者对话 · data/drug-kb mock · llm 适配器
public/skills/yibao/SKILL.md   可一句话安装进任意个人智能体的「医保 Skill」
```

## 完整文档
见仓库内 [`明济_提交文档.md`](明济_提交文档.md)(业务价值 / AI 创新 / 技术架构 / Agent 设计 / 算力说明 / 商业价值 / 交互设计)与 [`明济_PRD_经办智能体.md`](明济_PRD_经办智能体.md)。

## 边界与合规
演示数据全部为合成 mock(姓名虚构、脱敏);AI 只给疑点与依据,定性靠人;不做职业骗保团伙识别 / 关系网 / 异地 IP 判定;全程患者授权。真实落地需医保 / 平台方授权对接。
