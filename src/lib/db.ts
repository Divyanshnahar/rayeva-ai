// ============================================
// Rayeva — Neon PostgreSQL Database Layer
// ============================================
// Uses @neondatabase/serverless — works in both Node.js and Edge runtimes.
// SERVER-ONLY. Never import from client components.

import { neon, neonConfig } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "Missing DATABASE_URL environment variable. See .env.example.\n" +
    "Get a free Neon DB at https://console.neon.tech"
  );
}

// Enable connection caching for Next.js (reuses connections across hot reloads)
neonConfig.fetchConnectionCache = true;

// Export a pre-configured SQL tagged-template function
export const sql = neon(process.env.DATABASE_URL);

// ============================================
// Schema Initialization
// Run once via: npx tsx database/init.ts
// Or call initSchema() from a /api/setup route on first deploy.
// ============================================

export async function initSchema(): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id                      SERIAL PRIMARY KEY,
      name                    TEXT NOT NULL,
      description             TEXT NOT NULL,
      material                TEXT,
      category                TEXT NOT NULL,
      sub_category            TEXT NOT NULL,
      seo_tags                JSONB NOT NULL DEFAULT '[]',
      sustainability_filters  JSONB NOT NULL DEFAULT '[]',
      confidence_score        REAL NOT NULL DEFAULT 0,
      created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS proposals (
      id            SERIAL PRIMARY KEY,
      proposal_id   TEXT NOT NULL UNIQUE,
      business_type TEXT NOT NULL,
      budget        NUMERIC NOT NULL,
      currency      TEXT NOT NULL DEFAULT 'INR',
      preferences   JSONB NOT NULL DEFAULT '[]',
      output        JSONB NOT NULL,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS ai_logs (
      id            SERIAL PRIMARY KEY,
      module        TEXT NOT NULL,
      prompt        TEXT NOT NULL,
      response      TEXT NOT NULL,
      model         TEXT NOT NULL,
      tokens_used   INTEGER,
      latency_ms    INTEGER,
      success       BOOLEAN NOT NULL DEFAULT TRUE,
      error_message TEXT,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_ai_logs_module    ON ai_logs(module)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_ai_logs_created   ON ai_logs(created_at DESC)`;

  console.log("✅ Neon DB schema initialized.");
}
