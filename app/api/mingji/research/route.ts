import { researchStream } from "@/lib/mingji/engine";

// POST /api/mingji/research  body: { patientId }
// 返回 NDJSON 流(每行一个 ResearchStep),前端用 fetch reader 逐行解析。
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { patientId?: string };
  const patientId = body.patientId ?? "";
  if (!patientId) return Response.json({ error: "缺少 patientId" }, { status: 400 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const step of researchStream(patientId)) {
          controller.enqueue(encoder.encode(`${JSON.stringify(step)}\n`));
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : "研判失败";
        controller.enqueue(encoder.encode(`${JSON.stringify({ kind: "error", message })}\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
