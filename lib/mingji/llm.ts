// 明济 · MiniMax LLM 适配器(唯一对外集成点)
// 端点为 Anthropic Messages 兼容:POST {base}/v1/messages,头 x-api-key。
// 已用真实 key 实测连通(HTTP 200,模型 MiniMax-M3)。

export interface LlmOptions {
  system: string;
  user: string;
  maxTokens?: number;
  temperature?: number;
}

const BASE = process.env.MINIMAX_BASE_URL ?? "https://api.minimaxi.com/anthropic";
const MODEL = process.env.MINIMAX_MODEL ?? "MiniMax-M3";

export function llmConfigured(): boolean {
  return Boolean(process.env.MINIMAX_API_KEY);
}

interface AnthropicContent {
  type: string;
  text?: string;
}
interface AnthropicResponse {
  content?: AnthropicContent[];
}

export async function callLLM(opts: LlmOptions): Promise<string> {
  const key = process.env.MINIMAX_API_KEY;
  if (!key) throw new Error("MINIMAX_API_KEY 未配置");

  const res = await fetch(`${BASE}/v1/messages`, {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: opts.maxTokens ?? 1024,
      temperature: opts.temperature ?? 0.3,
      system: opts.system,
      messages: [{ role: "user", content: opts.user }],
    }),
    // Demo 场景:规则层已先流出,超过 12s 即走规则降级,避免路演现场长时间空转。
    signal: AbortSignal.timeout(Number(process.env.MINIMAX_TIMEOUT_MS ?? 12_000)),
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`MiniMax ${res.status}: ${t.slice(0, 300)}`);
  }

  const data = (await res.json()) as AnthropicResponse;
  return (data.content ?? [])
    .filter((c) => c.type === "text")
    .map((c) => c.text ?? "")
    .join("")
    .trim();
}

export async function callLLMJson<T>(opts: LlmOptions): Promise<T> {
  const raw = await callLLM(opts);
  return JSON.parse(extractJson(raw)) as T;
}

/** 从可能含 ``` 围栏或前后说明的文本里抠出第一个完整 JSON 对象 */
function extractJson(s: string): string {
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1] : s;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error(`LLM 未返回有效 JSON: ${s.slice(0, 200)}`);
  }
  return body.slice(start, end + 1);
}
