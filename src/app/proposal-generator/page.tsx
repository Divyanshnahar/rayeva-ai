"use client";

import { useState } from "react";
import type { ProposalOutput } from "@/types";
import { BUSINESS_TYPES, SUSTAINABILITY_FILTERS } from "@/types";

interface FormState {
  business_type: string;
  budget: string;
  currency: string;
  preferences: string[];
  additional_notes: string;
}

interface Result {
  output: ProposalOutput;
  proposal_id: string;
  meta: { latency_ms: number; tokens_used: number; model: string };
}

const EXAMPLE: FormState = {
  business_type: "Hotel",
  budget: "50000",
  currency: "INR",
  preferences: ["plastic-free", "compostable"],
  additional_notes: "Looking for products suitable for a 150-room boutique eco hotel.",
};

export default function ProposalGeneratorPage() {
  const [form, setForm] = useState<FormState>({
    business_type: "",
    budget: "",
    currency: "INR",
    preferences: [],
    additional_notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  function togglePreference(pref: string) {
    setForm((f) => ({
      ...f,
      preferences: f.preferences.includes(pref)
        ? f.preferences.filter((p) => p !== pref)
        : [...f.preferences, pref],
    }));
  }

  function loadExample() {
    setForm(EXAMPLE);
    setResult(null);
    setError(null);
  }

  async function handleSubmit() {
    setError(null);
    setResult(null);

    const budget = parseFloat(form.budget);
    if (!form.business_type) { setError("Please select a business type."); return; }
    if (!form.budget || isNaN(budget) || budget <= 0) { setError("Please enter a valid budget."); return; }
    if (form.preferences.length === 0) { setError("Select at least one sustainability preference."); return; }

    setLoading(true);
    try {
      const res = await fetch("/api/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_type: form.business_type,
          budget,
          currency: form.currency,
          preferences: form.preferences,
          additional_notes: form.additional_notes || undefined,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setResult({
        output: json.data.output,
        proposal_id: json.data.proposal_id,
        meta: json.meta,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: "40px 48px", maxWidth: "1100px" }}>
      {/* Header */}
      <div className="animate-fade-up" style={{ marginBottom: "36px" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "4px 12px",
            borderRadius: "100px",
            background: "var(--earth-dim)",
            border: "1px solid rgba(217,127,58,0.2)",
            marginBottom: "12px",
          }}
        >
          <span style={{ fontSize: "10px", color: "var(--earth)", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: "600" }}>
            Module 2
          </span>
        </div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "40px", fontWeight: "600", lineHeight: 1.1, marginBottom: "8px" }}>
          B2B Proposal Generator
        </h1>
        <p style={{ color: "var(--text-muted)", maxWidth: "560px" }}>
          Generate intelligent, budget-aware procurement proposals for eco-friendly products.
          AI allocates budget, suggests quantities, and calculates environmental impact.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: "24px" }}>
        {/* Form */}
        <div className="animate-fade-up animation-delay-100">
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: "600" }}>
                Business Details
              </h2>
              <button
                onClick={loadExample}
                style={{
                  fontSize: "12px",
                  color: "var(--earth)",
                  background: "none",
                  border: "1px solid rgba(217,127,58,0.3)",
                  borderRadius: "6px",
                  padding: "4px 10px",
                  cursor: "pointer",
                }}
              >
                Load Example
              </button>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label className="label">Business Type *</label>
              <select
                className="input-field"
                value={form.business_type}
                onChange={(e) => setForm((f) => ({ ...f, business_type: e.target.value }))}
                style={{ cursor: "pointer" }}
              >
                <option value="">Select business type…</option>
                {BUSINESS_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "8px", marginBottom: "16px" }}>
              <div>
                <label className="label">Budget *</label>
                <input
                  className="input-field"
                  type="number"
                  placeholder="e.g. 50000"
                  value={form.budget}
                  onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                  min={0}
                />
              </div>
              <div>
                <label className="label">Currency</label>
                <select
                  className="input-field"
                  value={form.currency}
                  onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                  style={{ cursor: "pointer" }}
                >
                  <option value="INR">INR ₹</option>
                  <option value="USD">USD $</option>
                  <option value="EUR">EUR €</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label className="label">Sustainability Preferences *</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {SUSTAINABILITY_FILTERS.map((pref) => {
                  const selected = form.preferences.includes(pref);
                  return (
                    <button
                      key={pref}
                      onClick={() => togglePreference(pref)}
                      style={{
                        fontSize: "11px",
                        padding: "4px 10px",
                        borderRadius: "100px",
                        cursor: "pointer",
                        fontFamily: "var(--font-mono)",
                        border: selected ? "1px solid rgba(217,127,58,0.4)" : "1px solid var(--border)",
                        background: selected ? "rgba(217,127,58,0.1)" : "var(--bg)",
                        color: selected ? "var(--earth)" : "var(--text-muted)",
                        transition: "all 0.15s",
                      }}
                    >
                      {selected ? "✓ " : ""}{pref}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label className="label">Additional Notes</label>
              <textarea
                className="input-field"
                placeholder="Any specific requirements, room counts, event size, etc."
                value={form.additional_notes}
                onChange={(e) => setForm((f) => ({ ...f, additional_notes: e.target.value }))}
                rows={3}
                style={{ resize: "vertical" }}
              />
            </div>

            <button
              className="btn-primary"
              style={{ width: "100%", background: "var(--earth)", color: "#1a0d05" }}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Generating Proposal…" : "Generate Proposal →"}
            </button>

            {error && (
              <div style={{ marginTop: "12px", padding: "12px", borderRadius: "8px", background: "rgba(224,85,85,0.08)", border: "1px solid rgba(224,85,85,0.2)", fontSize: "13px", color: "#e05555" }}>
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Result */}
        <div className="animate-fade-up animation-delay-200">
          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {[80, 200, 120].map((h, i) => (
                <div key={i} className="card" style={{ padding: "24px", height: `${h}px` }}>
                  <div className="skeleton" style={{ width: "140px", height: "16px", marginBottom: "16px" }} />
                  <div className="skeleton" style={{ width: "90%", height: "12px", marginBottom: "8px" }} />
                  <div className="skeleton" style={{ width: "70%", height: "12px" }} />
                </div>
              ))}
            </div>
          )}

          {!loading && !result && (
            <div className="card" style={{ padding: "64px 24px", textAlign: "center", color: "var(--text-dim)", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px" }}>
              <div style={{ fontSize: "40px", opacity: 0.3 }}>◉</div>
              <p style={{ fontSize: "13px" }}>Your proposal will appear here</p>
            </div>
          )}

          {!loading && result && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Header Card */}
              <div className="card" style={{ padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h2 style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: "600", marginBottom: "4px" }}>
                      Proposal for {result.output.business_type}
                    </h2>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-muted)" }}>
                      {result.output.proposal_id}
                    </span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: "600", color: "var(--earth)" }}>
                      ₹{result.output.total_cost.toLocaleString("en-IN")}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-dim)" }}>
                      Valid {result.output.validity_days} days
                    </div>
                  </div>
                </div>
              </div>

              {/* Impact Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <ImpactStat
                  icon="♻"
                  value={result.output.plastic_items_replaced.toLocaleString()}
                  label="plastic items replaced"
                  color="var(--accent)"
                />
                <ImpactStat
                  icon="🌿"
                  value={`${result.output.co2_avoided_kg}kg`}
                  label="CO₂ avoided"
                  color="var(--earth)"
                />
              </div>

              {/* Product Table */}
              <div className="card" style={{ overflow: "hidden" }}>
                <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
                  <h3 style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: "600" }}>
                    Product Mix
                  </h3>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "rgba(0,0,0,0.2)", borderBottom: "1px solid var(--border)" }}>
                      {["Product", "Qty", "Unit Price", "Cost", "Attributes"].map((col) => (
                        <th key={col} style={{ padding: "10px 16px", textAlign: "left", fontSize: "11px", fontWeight: "500", color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.output.products.map((product, i) => (
                      <tr key={i} style={{ borderBottom: i < result.output.products.length - 1 ? "1px solid var(--border)" : "none" }}>
                        <td style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "500" }}>
                          {product.name}
                        </td>
                        <td style={{ padding: "12px 16px", fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-muted)" }}>
                          {product.quantity.toLocaleString()}
                        </td>
                        <td style={{ padding: "12px 16px", fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-muted)" }}>
                          ₹{product.unit_price}
                        </td>
                        <td style={{ padding: "12px 16px", fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--earth)", fontWeight: "500" }}>
                          ₹{product.cost.toLocaleString("en-IN")}
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                            {product.sustainability_attributes.slice(0, 2).map((attr) => (
                              <span key={attr} className="tag" style={{ fontSize: "10px", padding: "2px 7px" }}>{attr}</span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Impact Summary */}
              <div className="card" style={{ padding: "20px", borderColor: "rgba(79,194,79,0.2)" }}>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "17px", fontWeight: "600", marginBottom: "10px", color: "var(--accent)" }}>
                  Impact Summary
                </h3>
                <p style={{ color: "var(--text-muted)", fontSize: "14px", lineHeight: 1.7 }}>
                  {result.output.impact_summary}
                </p>
              </div>

              {/* Metadata */}
              <div style={{ display: "flex", gap: "16px", fontSize: "11px", color: "var(--text-dim)", fontFamily: "var(--font-mono)", padding: "0 4px" }}>
                <span>{result.meta.latency_ms}ms latency</span>
                <span>·</span>
                <span>{result.meta.tokens_used} tokens</span>
                <span>·</span>
                <span>{result.meta.model}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ImpactStat({ icon, value, label, color }: { icon: string; value: string; label: string; color: string }) {
  return (
    <div className="card" style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: "14px" }}>
      <div style={{ fontSize: "22px" }}>{icon}</div>
      <div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "24px", fontWeight: "600", color, lineHeight: 1 }}>
          {value}
        </div>
        <div style={{ fontSize: "11px", color: "var(--text-dim)", marginTop: "2px" }}>{label}</div>
      </div>
    </div>
  );
}
