import { getDashboardStats } from "@/lib/logService";
import type { DashboardStats } from "@/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let stats: DashboardStats;
  try {
    stats = await getDashboardStats();
  } catch {
    stats = {
      total_products: 0,
      total_proposals: 0,
      total_ai_calls: 0,
      success_rate: 0,
      avg_latency_ms: 0,
      recent_logs: [],
    };
  }

  return (
    <div style={{ padding: "40px 48px", maxWidth: "1100px" }}>
      {/* Header */}
      <div className="animate-fade-up" style={{ marginBottom: "40px" }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "42px",
            fontWeight: "600",
            color: "var(--text)",
            lineHeight: 1.1,
            marginBottom: "8px",
          }}
        >
          AI Command Centre
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "15px" }}>
          Real-time overview of Rayeva&apos;s AI modules and system health.
        </p>
      </div>

      {/* Stats Grid */}
      <div
        className="animate-fade-up animation-delay-100"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px",
          marginBottom: "32px",
        }}
      >
        <StatCard label="Products Catalogued" value={stats.total_products} icon="◎" accent="green" />
        <StatCard label="Proposals Generated" value={stats.total_proposals} icon="◉" accent="earth" />
        <StatCard label="Total AI Calls" value={stats.total_ai_calls} icon="⟡" accent="green" />
        <StatCard
          label="Avg Latency"
          value={`${stats.avg_latency_ms}ms`}
          icon="◈"
          accent="neutral"
          subtitle={`${stats.success_rate}% success rate`}
        />
      </div>

      {/* Provider badges */}
      <div
        className="animate-fade-up animation-delay-200"
        style={{ display: "flex", gap: "10px", marginBottom: "28px" }}
      >
        <ProviderBadge label="Gemini 1.5 Flash" icon="✦" color="var(--accent)" />
        <ProviderBadge label="Neon PostgreSQL" icon="⬡" color="#50E3C2" />
      </div>

      {/* AI Logs Table */}
      <div className="card animate-fade-up animation-delay-300" style={{ overflow: "hidden" }}>
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: "600" }}>
            Recent AI Calls
          </h2>
          <span className="tag">Last 10</span>
        </div>

        {stats.recent_logs.length === 0 ? (
          <div style={{ padding: "48px", textAlign: "center", color: "var(--text-muted)" }}>
            No AI calls logged yet. Try generating a product category or proposal.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-body)" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "rgba(0,0,0,0.2)" }}>
                  {["Module", "Status", "Latency", "Tokens", "Timestamp"].map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: "11px",
                        fontWeight: "500",
                        color: "var(--text-muted)",
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.recent_logs.map((log, i) => (
                  <tr
                    key={log.id ?? i}
                    style={{ borderBottom: i < stats.recent_logs.length - 1 ? "1px solid var(--border)" : "none" }}
                  >
                    <td style={{ padding: "12px 16px" }}>
                      <span className={log.module === "categorize" ? "tag tag-green" : "tag tag-earth"}>
                        {log.module}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ fontSize: "12px", color: log.success ? "var(--accent)" : "#e05555", fontFamily: "var(--font-mono)" }}>
                        {log.success ? "✓ OK" : "✗ ERR"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-muted)" }}>
                      {log.latency_ms ?? "—"}ms
                    </td>
                    <td style={{ padding: "12px 16px", fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-muted)" }}>
                      {log.tokens_used ?? "—"}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: "12px", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
                      {log.created_at
                        ? new Date(log.created_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, accent, subtitle }: {
  label: string; value: string | number; icon: string;
  accent: "green" | "earth" | "neutral"; subtitle?: string;
}) {
  const accentColor =
    accent === "green" ? "var(--accent)" : accent === "earth" ? "var(--earth)" : "var(--text-muted)";
  return (
    <div className="card" style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
        <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>{label}</span>
        <span style={{ fontSize: "18px", color: accentColor, opacity: 0.7 }}>{icon}</span>
      </div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: "36px", fontWeight: "600", color: accentColor, lineHeight: 1, marginBottom: "4px" }}>
        {value}
      </div>
      {subtitle && <p style={{ fontSize: "11px", color: "var(--text-dim)" }}>{subtitle}</p>}
    </div>
  );
}

function ProviderBadge({ label, icon, color }: { label: string; icon: string; color: string }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: "6px",
      padding: "5px 12px", borderRadius: "100px",
      background: "var(--bg-card)", border: "1px solid var(--border)",
      fontSize: "12px", color,
    }}>
      <span>{icon}</span>
      <span style={{ color: "var(--text-muted)" }}>{label}</span>
    </div>
  );
}
