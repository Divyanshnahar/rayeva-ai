# Rayeva AI Systems

> AI-powered sustainable commerce platform — built with Gemini + Neon PostgreSQL

A full-stack Next.js 14 application with two fully functional AI modules and architecture designs for two additional modules.

---

## Live Modules

| Module | Status | Route |
|---|---|---|
| 1. AI Category & Tag Generator | ✅ Fully Implemented | `/category-generator` |
| 2. AI B2B Proposal Generator | ✅ Fully Implemented | `/proposal-generator` |
| 3. AI Impact Reporting | 📐 Architecture Designed | `/architecture` |
| 4. AI WhatsApp Support Bot | 📐 Architecture Designed | `/architecture` |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| AI | Google Gemini 1.5 Flash (`@google/generative-ai`) |
| Database | Neon serverless PostgreSQL (`@neondatabase/serverless`) |
| Validation | Zod (runtime schema validation of AI outputs) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS + CSS custom properties |

---

## Getting Started

### 1. Clone & Install

```bash
git clone <your-repo>
cd rayeva
npm install
```

### 2. Set Up Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Google Gemini — https://aistudio.google.com/app/apikey
GEMINI_API_KEY=AIzaSy...

# Neon PostgreSQL — https://console.neon.tech → New Project → Connection string
DATABASE_URL=postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### 3. Initialize Database

Run this once to create tables in your Neon project:

```bash
npx tsx database/init.ts
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Architecture

### Clean Separation of Concerns

```
src/
├── app/
│   ├── api/
│   │   ├── categorize/route.ts   ← REST endpoint, input validation only
│   │   ├── proposal/route.ts     ← REST endpoint, input validation only
│   │   └── logs/route.ts         ← Dashboard data endpoint
│   ├── dashboard/page.tsx        ← Server component, reads Neon directly
│   ├── category-generator/       ← Client UI for Module 1
│   ├── proposal-generator/       ← Client UI for Module 2
│   └── architecture/             ← Module 3 & 4 architecture docs
├── lib/
│   ├── db.ts                     ← Neon connection + schema init
│   ├── aiService.ts              ← ALL Gemini API calls + auto-logging
│   ├── categoryService.ts        ← Module 1 business logic + DB
│   ├── proposalService.ts        ← Module 2 business logic + DB
│   └── logService.ts             ← Dashboard/log queries
├── types/index.ts                ← All TypeScript types + constants
└── components/Sidebar.tsx
```

### AI ↔ Business Logic Separation

```
Request → API Route (validate inputs)
              ↓
        categoryService.ts (business logic)
              ↓
        aiService.ts → Gemini 1.5 Flash API
              ↓
        parseAIJson() + Zod validation
              ↓
        Business rules (category allow-list, budget cap)
              ↓
        Neon DB write (RETURNING * → typed Product)
              ↓
        JSON response
```

---

## Why Gemini 2.5 Flash?

- **`responseMimeType: "application/json"`** — native JSON mode, eliminates markdown fences
- **Fast** — average 1–2s for structured outputs
- **Generous free tier** — 15 RPM, 1M tokens/day on free plan
- **System instruction** — clean separation of system vs user prompt (identical pattern to Claude/GPT)

## Why Neon?

- **Serverless-first** — `@neondatabase/serverless` uses HTTP, works in Edge runtime and standard Node
- **JSONB columns** — `seo_tags`, `sustainability_filters`, `output` stored as native JSONB; Neon returns them as parsed JS objects (no `JSON.parse()` needed)
- **Branching** — create database branches for staging/preview deployments (unique to Neon)
- **Free tier** — 0.5 GB storage, 190 compute hours/month

---

## Database Schema (PostgreSQL)

```sql
-- Module 1 output
products (id SERIAL, name, description, material,
          category, sub_category,
          seo_tags JSONB, sustainability_filters JSONB,
          confidence_score REAL, created_at TIMESTAMPTZ)

-- Module 2 output
proposals (id SERIAL, proposal_id TEXT UNIQUE, business_type,
           budget NUMERIC, currency, preferences JSONB,
           output JSONB, created_at TIMESTAMPTZ)

-- All AI calls logged here (every module)
ai_logs (id SERIAL, module, prompt, response, model,
         tokens_used, latency_ms, success BOOLEAN,
         error_message, created_at TIMESTAMPTZ)
```

---

## API Reference

### POST /api/categorize

```json
{
  "name": "Bamboo Cutlery Set",
  "description": "Reusable bamboo fork, spoon, and knife set...",
  "material": "Bamboo"
}
```

### POST /api/proposal

```json
{
  "business_type": "Hotel",
  "budget": 50000,
  "currency": "INR",
  "preferences": ["plastic-free", "compostable"]
}
```

### GET /api/logs?type=stats

Returns dashboard stats from Neon.

---

## Key Technical Decisions

| Decision | Rationale |
|---|---|
| Gemini `responseMimeType: "application/json"` | Native JSON mode — cleaner than prompting "return only JSON" |
| Zod validation on AI outputs | Gemini can hallucinate schema — Zod catches mismatches before DB writes |
| Neon JSONB for arrays | `seo_tags`, `preferences` etc. are queryable as native Postgres arrays/JSON |
| Async logging (fire-and-forget) | `.catch()` on log writes so a DB log failure never breaks the AI response |
| Server-side budget guard | Prevents prompt injection from bypassing the budget cap |
