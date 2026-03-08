// ============================================
// Rayeva — GET /api/logs
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { getAILogs, getDashboardStats } from "@/lib/logService";

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type");

  if (type === "stats") {
    const stats = await getDashboardStats();
    return NextResponse.json({ success: true, data: stats });
  }

  const limitParam = req.nextUrl.searchParams.get("limit");
  const limit = Math.min(parseInt(limitParam || "100"), 500);
  const logs = await getAILogs(limit);
  return NextResponse.json({ success: true, data: logs });
}
