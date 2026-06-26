import { scanAlerts } from "@/lib/mingji/alerts";

// GET /api/mingji/alerts → 规则级预扫的参保人提醒(按风险排序)
export async function GET() {
  return Response.json({ alerts: scanAlerts() });
}
