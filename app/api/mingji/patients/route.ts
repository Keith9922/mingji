import { listPatients, getPatient } from "@/lib/mingji/data";

// GET /api/mingji/patients          → 患者列表(摘要)
// GET /api/mingji/patients?id=P1    → 单个患者完整时间线
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const p = getPatient(id);
    if (!p) return Response.json({ error: "未找到参保人" }, { status: 404 });
    return Response.json(p);
  }
  return Response.json({ patients: listPatients() });
}
