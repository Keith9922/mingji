import { setDisposition } from "@/lib/mingji/store";
import { getPatient } from "@/lib/mingji/data";

// POST /api/mingji/confirm  body: { patientId, action, doctor? }
// 医生一键处置 → 记录处置,供患者端对齐解释读取。
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    patientId?: string;
    action?: string;
    doctor?: string;
  };
  const patientId = body.patientId ?? "";
  const action = body.action ?? "";
  if (!patientId || !action) {
    return Response.json({ error: "缺少 patientId 或 action" }, { status: 400 });
  }
  if (!getPatient(patientId)) {
    return Response.json({ error: "未找到参保人" }, { status: 404 });
  }
  const disposition = {
    patientId,
    action,
    doctor: body.doctor ?? "接诊医生",
    at: new Date().toISOString(),
  };
  setDisposition(disposition);
  return Response.json({ ok: true, disposition });
}
