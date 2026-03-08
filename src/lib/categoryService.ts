// ============================================
// Rayeva — Category & Tag Service (Module 1)
// ============================================
// Business logic for AI-powered product categorization.
// Uses Neon PostgreSQL via tagged-template sql queries.

import { z } from "zod";
import { callAI, parseAIJson } from "./aiService";
import { sql } from "./db";
import type { CategoryInput, CategoryOutput, Product } from "@/types";
import { PRODUCT_CATEGORIES, SUSTAINABILITY_FILTERS } from "@/types";

// --- Zod schema for runtime validation of Gemini output ---

const CategoryOutputSchema = z.object({
  category: z.string(),
  sub_category: z.string(),
  seo_tags: z.array(z.string()).min(3).max(12),
  sustainability_filters: z.array(z.string()),
  confidence_score: z.number().min(0).max(1),
});

// --- System prompt ---

const SYSTEM_PROMPT = `
You are a sustainable product cataloging expert for Rayeva, an eco-commerce platform.

Your ONLY job is to classify a product and return a strictly valid JSON object.

Allowed categories (use EXACTLY one):
${PRODUCT_CATEGORIES.map((c) => `- ${c}`).join("\n")}

Allowed sustainability_filters (use only from this list, pick all that apply):
${SUSTAINABILITY_FILTERS.map((f) => `- ${f}`).join("\n")}

Rules:
1. Return ONLY a JSON object — no explanation, no markdown, no preamble.
2. seo_tags: 5–10 lowercase, hyphenated, highly searchable terms.
3. sub_category: a specific niche within the main category (2–4 words).
4. confidence_score: a float 0.0–1.0 representing your classification confidence.
5. If the product does not clearly fit a category, choose the closest and lower confidence_score.

JSON shape:
{
  "category": string,
  "sub_category": string,
  "seo_tags": string[],
  "sustainability_filters": string[],
  "confidence_score": number
}
`.trim();

// --- Main service function ---

export async function categorizeProduct(input: CategoryInput): Promise<{
  output: CategoryOutput;
  product: Product;
  latencyMs: number;
  tokensUsed?: number;
}> {
  if (!input.name?.trim() || !input.description?.trim()) {
    throw new Error("Product name and description are required.");
  }

  const userPrompt = `
Product Name: ${input.name.trim()}
Description: ${input.description.trim()}
${input.material ? `Material: ${input.material.trim()}` : ""}

Classify this product and return the JSON object.
`.trim();

  const { raw, tokensUsed, latencyMs } = await callAI({
    module: "categorize",
    systemPrompt: SYSTEM_PROMPT,
    userPrompt,
    maxTokens: 600,
  });

  const parsed = parseAIJson<CategoryOutput>(raw);
  const validated = CategoryOutputSchema.safeParse(parsed);

  if (!validated.success) {
    throw new Error(
      `Gemini output failed schema validation: ${validated.error.message}`
    );
  }

  const output = validated.data;

  // Business Logic: Enforce category allow-list
  if (!PRODUCT_CATEGORIES.includes(output.category as (typeof PRODUCT_CATEGORIES)[number])) {
    output.category = PRODUCT_CATEGORIES[0];
    output.confidence_score = Math.min(output.confidence_score, 0.4);
  }

  const product = await saveProduct(input, output);

  return { output, product, latencyMs, tokensUsed };
}

// --- Database operations ---

async function saveProduct(input: CategoryInput, output: CategoryOutput): Promise<Product> {
  const rows = await sql`
    INSERT INTO products
      (name, description, material, category, sub_category, seo_tags, sustainability_filters, confidence_score)
    VALUES
      (${input.name}, ${input.description}, ${input.material ?? null},
       ${output.category}, ${output.sub_category},
       ${JSON.stringify(output.seo_tags)}, ${JSON.stringify(output.sustainability_filters)},
       ${output.confidence_score})
    RETURNING *
  `;
  return parseProductRow(rows[0]);
}

export async function getAllProducts(limit = 50): Promise<Product[]> {
  const rows = await sql`SELECT * FROM products ORDER BY created_at DESC LIMIT ${limit}`;
  return rows.map(parseProductRow);
}

export async function getProductById(id: number): Promise<Product | null> {
  const rows = await sql`SELECT * FROM products WHERE id = ${id}`;
  return rows[0] ? parseProductRow(rows[0]) : null;
}

// Neon returns JSONB as already-parsed JS objects
function parseProductRow(row: Record<string, unknown>): Product {
  return {
    id: row.id as number,
    name: row.name as string,
    description: row.description as string,
    material: row.material as string | undefined,
    category: row.category as string,
    sub_category: row.sub_category as string,
    seo_tags: row.seo_tags as string[],
    sustainability_filters: row.sustainability_filters as string[],
    confidence_score: row.confidence_score as number,
    created_at: row.created_at as string,
  };
}
