// ============================================
// Rayeva — Log & Dashboard Service (Neon)
// ============================================

import { sql } from "./db";
import type { AILog, DashboardStats } from "@/types";

export async function getAILogs(limit = 100): Promise<AILog[]> {
  const rows = await sql`
    SELECT * FROM ai_logs ORDER BY created_at DESC LIMIT ${limit}
  `;
  return rows.map((r) => ({ ...(r as AILog), success: Boolean(r.success) }));
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [productsRow] = await sql`SELECT COUNT(*)::int AS c FROM products`;
  const [proposalsRow] = await sql`SELECT COUNT(*)::int AS c FROM proposals`;

  const [logStats] = await sql`
    SELECT
      COUNT(*)::int                                            AS total,
      SUM(CASE WHEN success THEN 1 ELSE 0 END)::int           AS successes,
      ROUND(AVG(latency_ms))::int                             AS avg_latency
    FROM ai_logs
  `;

  const recentLogs = await sql`
    SELECT * FROM ai_logs ORDER BY created_at DESC LIMIT 10
  `;

  const total = logStats.total ?? 0;
  const successes = logStats.successes ?? 0;

  return {
    total_products: productsRow.c,
    total_proposals: proposalsRow.c,
    total_ai_calls: total,
    success_rate: total > 0 ? Math.round((successes / total) * 100) : 0,
    avg_latency_ms: logStats.avg_latency ?? 0,
    recent_logs: recentLogs.map((r) => ({ ...(r as AILog), success: Boolean(r.success) })),
  };
}
