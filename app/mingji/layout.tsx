import type { Metadata } from "next";
import "./mingji.css";

export const metadata: Metadata = {
  title: "明济 · 循证研判式医保经办智能体",
  description:
    "以购药行为为锚,AI 研判用药合理性;医生一键处置 + 报销预填,患者大白话对齐。一脑两端,监管与服务同源。",
};

export default function MingjiLayout({ children }: { children: React.ReactNode }) {
  return <div className="mj-root">{children}</div>;
}
