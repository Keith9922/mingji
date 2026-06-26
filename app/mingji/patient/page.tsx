"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { HeartPulse, ShieldCheck, Send, Loader, Sparkles, User, Download } from "lucide-react";
import { TopBar } from "../_components/top-bar";
import type { PatientSummary } from "@/lib/mingji/types";

interface Msg {
  role: "user" | "assistant";
  content: string;
  llmUsed?: boolean;
}

const SUGGESTIONS = [
  "我这个月的药还能报销吗?",
  "我需要复查吗?",
  "我的用药有没有问题?",
  "医生怎么处理的?",
];

const OPENER = "帮我看看我最近的用药和报销情况";

export default function PatientAgentPage() {
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const seqRef = useRef(0); // 请求序号:只有最新一次的响应才允许落地,杜绝切身份串台

  useEffect(() => {
    fetch("/api/mingji/patients")
      .then((r) => r.json() as Promise<{ patients: PatientSummary[] }>)
      .then((d) => setPatients(d.patients))
      .catch(() => toast.error("加载失败"));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const send = useCallback(async (text: string, pid: string, history: Msg[]) => {
    const clean = text.trim();
    if (!clean) return;
    abortRef.current?.abort(); // 取消上一个在途请求
    const ac = new AbortController();
    abortRef.current = ac;
    const myseq = ++seqRef.current;
    setMessages([...history, { role: "user", content: clean }]);
    setInput("");
    setSending(true);
    try {
      const r = await fetch("/api/mingji/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          patientId: pid,
          message: clean,
          history: history.map((m) => ({ role: m.role, content: m.content })),
        }),
        signal: ac.signal,
      });
      const d = (await r.json()) as { text: string; llmUsed: boolean };
      if (seqRef.current !== myseq) return; // 已切身份 / 有更新请求 → 丢弃,避免串台
      setMessages((prev) => [...prev, { role: "assistant", content: d.text, llmUsed: d.llmUsed }]);
    } catch (e) {
      if ((e as { name?: string })?.name === "AbortError" || seqRef.current !== myseq) return;
      toast.error("医保 Skill 开小差了,请重试");
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "网络好像不太好,稍后再问我一次吧。" },
      ]);
    } finally {
      if (seqRef.current === myseq) setSending(false);
    }
  }, []);

  const selectIdentity = useCallback(
    (id: string) => {
      abortRef.current?.abort();
      setSelectedId(id);
      setMessages([]);
      send(OPENER, id, []);
    },
    [send],
  );

  const me = patients.find((p) => p.id === selectedId) ?? null;

  return (
    <div className="min-h-dvh">
      <TopBar active="patient" />
      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
        {/* 身份 = 装了医保 Skill 的个人智能体 */}
        <section className="rounded-3xl border border-stone-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-stone-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            选择身份 · 已装「医保 Skill」的个人智能体
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {patients.map((p) => (
              <button
                key={p.id}
                onClick={() => selectIdentity(p.id)}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                  p.id === selectedId
                    ? "border-rose-300 bg-rose-50 text-rose-700"
                    : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"
                }`}
              >
                {p.name}
                <span className="ml-1.5 text-[10px] text-stone-400">{p.scenario.split(/[ ·/+]/)[0]}</span>
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-stone-400">
            提示:不同身份对应不同剧情(囤药 / 复查 / 配伍…)。想看完整「医患闭环」,先去{" "}
            <a href="/mingji/doctor" className="font-medium text-emerald-700 hover:underline">
              医生端
            </a>{" "}
            处置「张建国」,再回这里选「张建国」。
          </p>
        </section>

        {!selectedId ? (
          <div className="mt-6 rounded-3xl border border-dashed border-stone-300 bg-white/60 p-8 text-center text-sm text-stone-500">
            选一个身份,你的「医保 Skill」会用大白话陪你聊医保:能不能报、要不要复查、用药有没有问题。
          </div>
        ) : (
          <section className="mt-5">
            {/* 医保 Skill 身份条 */}
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-rose-100 text-rose-600">
                <HeartPulse className="h-5 w-5" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-stone-900">医保 Skill</span>
                </div>
                <div className="truncate text-xs text-stone-400">
                  {me ? `${me.name} · ${me.insuranceType}` : ""}
                </div>
              </div>
            </div>

            {/* 对话 */}
            <div className="mt-3 flex flex-col gap-3">
              {messages.map((m, i) => (
                <Bubble key={i} msg={m} />
              ))}
              {sending && (
                <div className="flex items-start gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-600">
                    <HeartPulse className="h-3.5 w-3.5" />
                  </span>
                  <div className="rounded-3xl rounded-tl-sm border border-stone-200 bg-white px-3.5 py-2.5">
                    <span className="flex items-center gap-2 text-sm text-stone-500">
                      <Loader className="h-3.5 w-3.5 animate-spin text-rose-500" />
                      医保 Skill 正在看你的情况…
                    </span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* 建议问题 */}
            {!sending && (
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => selectedId && send(q, selectedId, messages)}
                    className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-600 transition-colors hover:border-rose-300 hover:text-rose-700"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* 输入 */}
            <form
              className="mt-3 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (selectedId) send(input, selectedId, messages);
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="问问医保 Skill,比如:这个药还能报吗?"
                className="min-w-0 flex-1 rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:border-rose-300"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="发送"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-rose-600 text-white transition-colors hover:bg-rose-700 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </section>
        )}

        <InstallSkillCard />
      </main>
    </div>
  );
}

function copyText(text: string) {
  try {
    navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {
      /* ignore */
    }
    document.body.removeChild(ta);
  }
}

function InstallSkillCard() {
  const [copied, setCopied] = useState(false);
  const [origin] = useState(() => (typeof window === "undefined" ? "" : window.location.origin));
  const line = `帮我安装这个医保 Skill,以后帮我盯用药、复查和报销:${origin}/skills/yibao/SKILL.md`;
  return (
    <section className="mt-6 rounded-3xl border border-emerald-200 bg-emerald-50/50 p-5">
      <div className="flex items-center gap-2">
        <Download className="h-4.5 w-4.5 text-emerald-600" strokeWidth={2} />
        <h3 className="text-sm font-semibold text-stone-800">把医保 Skill 装进你的 agent</h3>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-stone-500">
        复制下面这句话,丢给你自己的 AI 助手(豆包 / Kimi / ChatGPT 等),它就会把这个「医保 Skill」装上,以后自动帮你盯用药、排复查、讲报销。
      </p>
      <div className="mt-3 flex items-start gap-2 rounded-2xl border border-stone-200 bg-white p-3">
        <code suppressHydrationWarning className="flex-1 break-all text-xs leading-relaxed text-stone-700">{line}</code>
        <button
          onClick={() => {
            copyText(line);
            setCopied(true);
            toast.success("已复制,丢给你的 agent 即可");
          }}
          className="shrink-0 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          {copied ? "已复制" : "复制"}
        </button>
      </div>
      <a
        href="/skills/yibao/SKILL.md"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
      >
        查看 Skill 文件 →
      </a>
    </section>
  );
}

function Bubble({ msg }: { msg: Msg }) {
  if (msg.role === "user") {
    return (
      <div className="flex items-start justify-end gap-2">
        <div className="max-w-[80%] rounded-3xl rounded-tr-sm bg-rose-600 px-3.5 py-2.5 text-sm leading-relaxed text-white">
          {msg.content}
        </div>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-stone-200 text-stone-500">
          <User className="h-3.5 w-3.5" />
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-2">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-600">
        <HeartPulse className="h-3.5 w-3.5" />
      </span>
      <div className="max-w-[85%] rounded-3xl rounded-tl-sm border border-stone-200 bg-white px-3.5 py-2.5">
        <p className="text-sm leading-relaxed text-stone-800">{msg.content}</p>
        {msg.llmUsed && (
          <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-stone-400">
            <Sparkles className="h-2.5 w-2.5" />
            MiniMax-M3
          </span>
        )}
      </div>
    </div>
  );
}
