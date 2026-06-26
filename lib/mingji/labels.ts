// 明济 · 风险类型中文标签(医生端 / 监管中台 共享,避免各处重复定义)
import type { RiskType } from "./types";

export const RISK_CN: Record<RiskType, string> = {
  none: "未见异常",
  overstock: "超量囤药",
  resale: "倒卖回流",
  impersonation: "冒名 / 代购",
  "indication-mismatch": "对症不符",
  interaction: "配伍禁忌",
  "follow-up-overdue": "复查超期",
};
