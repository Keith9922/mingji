import { answerPatient, type ChatTurn } from "@/lib/mingji/agent";

// POST /api/mingji/agent  body: { patientId, message, history? }
// 患者个人智能体「龙虾」对话。
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    patientId?: string;
    message?: string;
    history?: ChatTurn[];
  };
  const patientId = body.patientId ?? "";
  const message = body.message ?? "";
  if (!patientId) return Response.json({ error: "缺少 patientId" }, { status: 400 });

  const { text, llmUsed } = await answerPatient(
    patientId,
    message,
    Array.isArray(body.history) ? body.history : [],
  );
  return Response.json({ text, llmUsed });
}
