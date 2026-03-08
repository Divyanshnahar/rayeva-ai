"use client";

import { useState } from "react";
import type { CategoryOutput } from "@/types";
import { PRODUCT_CATEGORIES } from "@/types";

interface FormState {
  name: string;
  description: string;
  material: string;
}

interface Result {
  output: CategoryOutput;
  product_id: number;
  meta: { latency_ms: number; tokens_used: number; model: string };
}

const EXAMPLE = {
  name: "Bamboo Cutlery Set",
  description:
    "Reusable bamboo fork, spoon, and knife set for eco-friendly dining on the go. Lightweight, durable, and fully biodegradable.",
  material: "Bamboo",
};

export default function CategoryGeneratorPage() {
  const [form, setForm] = useState<FormState>({ name: "", description: "", material: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  function set(field: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function loadExample() {
    setForm(EXAMPLE);
    setResult(null);
    setError(null);
  }

  async function handleSubmit() {
    setError(null);
    setResult(null);

    if (!form.name.trim() || !form.description.trim()) {
      setError("Product name and description are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/categorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      // the API wraps the data inside `data` and includes a `meta` object
      setResult({
        output: json.data.output,
        product_id: json.data.product_id,
        meta: json.meta,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const confidence = result?.output?.confidence_score ? Math.round(result.output.confidence_score * 100) : 0;

  return (
    <div style={{ padding: "40px 48px", maxWidth: "900px" }}>
      {/* Header */}
      <div className="animate-fade-up" style={{ marginBottom: "36px" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "4px 12px",
            borderRadius: "100px",
            background: "var(--accent-dim)",
            border: "1px solid rgba(79,194,79,0.2)",
            marginBottom: "12px",
          }}
        >
          <span style={{ fontSize: "10px", color: "var(--accent)", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: "600" }}>
            Module 1
          </span>
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "40px",
            fontWeight: "600",
            lineHeight: 1.1,
            marginBottom: "8px",
          }}
        >
          Category & Tag Generator
        </h1>
        <p style={{ color: "var(--text-muted)", maxWidth: "540px" }}>
          AI-powered product classification. Input a product description and get structured categories,
          SEO tags, and sustainability filters — ready for your database.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        {/* Form */}
        <div className="animate-fade-up animation-delay-100">
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: "600" }}>
                Product Details
              </h2>
              <button
                onClick={loadExample}
                style={{
                  fontSize: "12px",
                  color: "var(--accent)",
                  background: "none",
                  border: "1px solid rgba(79,194,79,0.3)",
                  borderRadius: "6px",
                  padding: "4px 10px",
                  cursor: "pointer",
                }}
              >
                Load Example
              </button>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label className="label">Product Name *</label>
              <input
                className="input-field"
                placeholder="e.g. Bamboo Cutlery Set"
                value={form.name}
                onChange={set("name")}
              />
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label className="label">Description *</label>
              <textarea
                className="input-field"
                placeholder="Describe the product, its use case, and any sustainability features..."
                value={form.description}
                onChange={set("description")}
                rows={4}
                style={{ resize: "vertical", minHeight: "100px" }}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label className="label">Material (optional)</label>
              <input
                className="input-field"
                placeholder="e.g. Bamboo, Recycled PET, Cornstarch"
                value={form.material}
                onChange={set("material")}
              />
            </div>

            <button
              className="btn-primary"
              style={{ width: "100%" }}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <LoadingDots /> Classifying…
                </span>
              ) : (
                "Generate Classification →"
              )}
            </button>

            {error && (
              <div
                style={{
                  marginTop: "12px",
                  padding: "12px",
                  borderRadius: "8px",
                  background: "rgba(224,85,85,0.08)",
                  border: "1px solid rgba(224,85,85,0.2)",
                  fontSize: "13px",
                  color: "#e05555",
                }}
              >
                {error}
              </div>
            )}
          </div>

          {/* Allowed categories reference */}
          <div className="card" style={{ padding: "20px", marginTop: "16px" }}>
            <h3 style={{ fontSize: "12px", color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "12px" }}>
              Available Categories
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {PRODUCT_CATEGORIES.map((c) => (
                <span key={c} className="tag">{c}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Result */}
        <div className="animate-fade-up animation-delay-200">
          {loading && <LoadingSkeleton />}

          {!loading && !result && (
            <div
              className="card"
              style={{
                padding: "48px 24px",
                textAlign: "center",
                color: "var(--text-dim)",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
              }}
            >
              <div style={{ fontSize: "40px", opacity: 0.3 }}>◎</div>
              <p style={{ fontSize: "13px" }}>
                AI classification results will appear here
              </p>
            </div>
          )}

          {!loading && result && result.output && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Category & Sub-category */}
              <div className="card" style={{ padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
                  <h3 style={{ fontFamily: "var(--font-display)", fontSize: "17px", fontWeight: "600" }}>
                    Classification
                  </h3>
                  <ConfidenceBadge score={confidence} />
                </div>
                <div style={{ marginBottom: "12px" }}>
                  <span className="label">Category</span>
                  <span className="tag tag-green" style={{ fontSize: "13px", padding: "5px 12px" }}>
                    {result.output.category}
                  </span>
                </div>
                <div>
                  <span className="label">Sub-category</span>
                  <span className="tag" style={{ fontSize: "13px", padding: "5px 12px" }}>
                    {result.output.sub_category}
                  </span>
                </div>
              </div>

              {/* SEO Tags */}
              <div className="card" style={{ padding: "20px" }}>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "17px", fontWeight: "600", marginBottom: "12px" }}>
                  SEO Tags
                </h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {result.output.seo_tags.map((tag) => (
                    <span key={tag} className="tag tag-green">{tag}</span>
                  ))}
                </div>
              </div>

              {/* Sustainability Filters */}
              <div className="card" style={{ padding: "20px" }}>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "17px", fontWeight: "600", marginBottom: "12px" }}>
                  Sustainability Filters
                </h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {result.output.sustainability_filters.map((f) => (
                    <span key={f} className="tag tag-earth">{f}</span>
                  ))}
                </div>
              </div>

              {/* JSON Output */}
              <div className="card" style={{ padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                  <h3 style={{ fontFamily: "var(--font-display)", fontSize: "17px", fontWeight: "600" }}>
                    JSON Output
                  </h3>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <span style={{ fontSize: "11px", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
                      {result.meta.latency_ms}ms
                    </span>
                    <span style={{ fontSize: "11px", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
                      {result.meta.tokens_used} tokens
                    </span>
                  </div>
                </div>
                <pre
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "11px",
                    color: "var(--accent)",
                    background: "var(--bg)",
                    padding: "16px",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    overflow: "auto",
                    lineHeight: 1.6,
                  }}
                >
                  {JSON.stringify(result.output, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConfidenceBadge({ score }: { score: number }) {
  const color = score >= 80 ? "var(--accent)" : score >= 60 ? "var(--earth)" : "#e05555";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "12px",
        color,
        fontFamily: "var(--font-mono)",
      }}
    >
      <div
        style={{
          width: "40px",
          height: "4px",
          borderRadius: "2px",
          background: "var(--border)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${score}%`,
            height: "100%",
            background: color,
            borderRadius: "2px",
            transition: "width 0.5s ease",
          }}
        />
      </div>
      {score}% conf.
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {[140, 120, 120, 160].map((h, i) => (
        <div key={i} className="card" style={{ padding: "20px", height: `${h}px` }}>
          <div className="skeleton" style={{ width: "120px", height: "16px", marginBottom: "16px" }} />
          <div className="skeleton" style={{ width: "80%", height: "12px", marginBottom: "8px" }} />
          <div className="skeleton" style={{ width: "60%", height: "12px" }} />
        </div>
      ))}
    </div>
  );
}

function LoadingDots() {
  return (
    <span style={{ display: "inline-flex", gap: "3px" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: "4px",
            height: "4px",
            borderRadius: "50%",
            background: "currentColor",
            animation: `pulse 1.4s ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </span>
  );
}
