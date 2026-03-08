// ============================================
// Rayeva — B2B Proposal Service (Module 2)
// ============================================
// Business logic for AI-powered B2B proposal generation.
// Uses Neon PostgreSQL via tagged-template sql queries.

import { z } from "zod";
import { ResponseSchema, FunctionDeclarationSchemaType } from "@google/generative-ai";
import { callAI } from "./aiService";
import { sql } from "./db";
import type { ProposalInput, ProposalOutput, ProposalProduct, Proposal } from "@/types";

// --- Zod schema for AI output validation ---

const ProposalProductSchema = z.object({
  name: z.string(),
  quantity: z.number().int().positive(),
  unit_price: z.number().positive(),
  cost: z.number().positive(),
  category: z.string(),
  sustainability_attributes: z.array(z.string()),
});

const ProposalOutputSchema = z.object({
  products: z.array(ProposalProductSchema).min(1).max(8),
  total_cost: z.number().positive(),
  currency: z.string(),
  impact_summary: z.string().min(20),
  plastic_items_replaced: z.number().int().nonnegative(),
  co2_avoided_kg: z.number().nonnegative(),
  validity_days: z.number().int().positive(),
});

// --- Gemini Native Schema (Forces AI structure & speed) ---
// --- Gemini Native Schema (Forces AI structure & speed) ---
// --- Gemini Native Schema (Forces AI structure & speed) ---
const geminiProposalSchema: ResponseSchema = {
  type: FunctionDeclarationSchemaType.OBJECT,
  properties: {
    products: {
      type: FunctionDeclarationSchemaType.ARRAY,
      items: {
        type: FunctionDeclarationSchemaType.OBJECT,
        properties: {
          name: { type: FunctionDeclarationSchemaType.STRING },
          quantity: { type: FunctionDeclarationSchemaType.INTEGER },
          unit_price: { type: FunctionDeclarationSchemaType.NUMBER },
          cost: { type: FunctionDeclarationSchemaType.NUMBER },
          category: { type: FunctionDeclarationSchemaType.STRING },
          sustainability_attributes: {
            type: FunctionDeclarationSchemaType.ARRAY,
            items: { type: FunctionDeclarationSchemaType.STRING },
          },
        },
        required: ["name", "quantity", "unit_price", "cost", "category", "sustainability_attributes"],
      },
    },
    total_cost: { type: FunctionDeclarationSchemaType.NUMBER },
    currency: { type: FunctionDeclarationSchemaType.STRING },
    impact_summary: { type: FunctionDeclarationSchemaType.STRING },
    plastic_items_replaced: { type: FunctionDeclarationSchemaType.INTEGER },
    co2_avoided_kg: { type: FunctionDeclarationSchemaType.NUMBER },
    validity_days: { type: FunctionDeclarationSchemaType.INTEGER },
  },
  required: [
    "products",
    "total_cost",
    "currency",
    "impact_summary",
    "plastic_items_replaced",
    "co2_avoided_kg",
    "validity_days",
  ],
}as unknown as ResponseSchema;

// --- System prompt ---

const SYSTEM_PROMPT = `
You are a B2B sustainability consultant for Rayeva, an eco-commerce platform operating in India.

Your job: generate a realistic, actionable product procurement proposal based on a business's needs.

Rules:
1. Return ONLY a valid JSON object.
2. Products should be genuinely eco-friendly (bamboo, compostable, recycled, etc.).
3. Budget allocation must be smart — spread across 2–6 products appropriate for the business type.
4. total_cost must equal the sum of all product costs and must NOT exceed the provided budget.
5. unit_price should be realistic for Indian market (INR). Examples: bamboo cutlery ₹45–65, paper bags ₹25–40, compostable plates ₹38–55.
6. impact_summary: 2–3 sentences. Quantify plastic replaced, carbon avoided. Be specific.
7. plastic_items_replaced: integer count of single-use plastic items this order replaces.
8. co2_avoided_kg: estimated kg of CO2 emissions avoided (use 6kg CO2 per kg plastic, 1 plastic item ≈ 3–5g).
9. validity_days: always 30.
`.trim();

// --- Utility helpers ---

/**
 * Attempt to fix common JSON formatting issues (trailing commas, missing closing braces).
 * Handles gracefully repairing truncated JSON strings.
 */
// function autoRepairJson(raw: string): string | null {
//   let candidate = raw.trim();
//   candidate = candidate.replace(/```json?|```/gi, "");

//   const count = (str: string, ch: string) => (str.match(new RegExp(`\\${ch}`, "g")) || []).length;

//   const tryParseWithClosers = (str: string) => {
//     let testStr = str.replace(/,\s*$/, "");
    
//     const openBrace = count(testStr, "{");
//     const closeBrace = count(testStr, "}");
//     const openBracket = count(testStr, "[");
//     const closeBracket = count(testStr, "]");

//     if (closeBracket < openBracket) testStr += "]".repeat(openBracket - closeBracket);
//     if (closeBrace < openBrace) testStr += "}".repeat(openBrace - closeBrace);

//     try {
//       JSON.parse(testStr);
//       return testStr;
//     } catch {
//       return null;
//     }
//   };

//   const quickFix = tryParseWithClosers(candidate);
//   if (quickFix) return quickFix;

//   let trimmed = candidate;
//   while (trimmed.length > 0) {
//     trimmed = trimmed.slice(0, -1).trim();
//     if (trimmed.endsWith('\\')) continue; 

//     const repaired = tryParseWithClosers(trimmed);
//     if (repaired) return repaired;
//   }

//   return null;
// }

// --- Main service function ---

export async function generateProposal(input: ProposalInput): Promise<{
  output: ProposalOutput;
  proposal: Proposal;
  latencyMs: number;
  tokensUsed?: number;
}> {
  if (!input.business_type?.trim()) throw new Error("Business type is required.");
  if (!input.budget || input.budget <= 0) throw new Error("Budget must be a positive number.");
  if (!input.preferences?.length) throw new Error("At least one preference is required.");

  const currency = input.currency || "INR";

  const userPrompt = `
Business Type: ${input.business_type}
Budget: ${currency} ${input.budget.toLocaleString()}
Preferences: ${input.preferences.join(", ")}
${input.additional_notes ? `Additional Notes: ${input.additional_notes}` : ""}

Generate a product procurement proposal. Ensure total_cost <= ${input.budget}.
  `.trim();

  let aiOutput!: Omit<ProposalOutput, "proposal_id" | "business_type" | "generated_at">;
  let raw = "";
  let attempts = 0;
  const MAX_ATTEMPTS = 3;
  let finalLatency = 0;
  let finalTokens = 0;

  while (attempts < MAX_ATTEMPTS) {
    attempts++;
    try {
      const response = await callAI({
        module: "proposal",
        systemPrompt: SYSTEM_PROMPT,
        userPrompt,
        maxTokens: 2000,
        responseSchema: geminiProposalSchema, 
      });

      raw = response.raw?.trim() ?? "";
      if (!raw) throw new Error("Empty response");

      // Strip fences just in case
      raw = raw.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();

      const parsed = JSON.parse(raw);
      const validated = ProposalOutputSchema.safeParse(parsed);

      if (!validated.success) {
        throw new Error(validated.error.issues[0].message);
      }

      // If we make it here, the JSON is perfect!
      aiOutput = validated.data;
      finalLatency = response.latencyMs;
      finalTokens = response.tokensUsed ?? 0;
      
      break; // Success! Exit the loop immediately.

    } catch (err) {
      console.warn(`[Rayeva] AI Attempt ${attempts} failed. Retrying...`);
      if (attempts === MAX_ATTEMPTS) {
        console.error(`[Rayeva] Final AI Output Failure. Raw string:\n${raw}`);
        const message = err instanceof Error ? err.message : "parse error";
        throw new Error(`Gemini API failed after 3 attempts: ${message}`);
      }
    }
  }

  // --- Business Logic Budget Guard ---

  if (aiOutput.total_cost > input.budget * 1.02) {
    const scaleFactor = input.budget / aiOutput.total_cost;

    aiOutput.products = aiOutput.products.map((p: ProposalProduct) => ({
      ...p,
      quantity: Math.floor(p.quantity * scaleFactor),
      cost: Math.floor(p.cost * scaleFactor),
    }));

    aiOutput.total_cost = aiOutput.products.reduce(
      (sum: number, p: ProposalProduct) => sum + p.cost,
      0
    );
  }

  const proposalId = generateProposalId();

  const output: ProposalOutput = {
    ...aiOutput,
    proposal_id: proposalId,
    business_type: input.business_type,
    currency,
    generated_at: new Date().toISOString(),
  };

  const proposal = await saveProposal(input, output);

  return { 
    output, 
    proposal, 
    latencyMs: finalLatency, 
    tokensUsed: finalTokens 
  };
}

// --- Helpers ---

function generateProposalId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `RVP-${timestamp}-${random}`;
}

// --- Database operations ---

async function saveProposal(input: ProposalInput, output: ProposalOutput): Promise<Proposal> {
  const rows = await sql`
    INSERT INTO proposals (proposal_id, business_type, budget, currency, preferences, output)
    VALUES (
      ${output.proposal_id}, ${input.business_type}, ${input.budget},
      ${output.currency}, ${JSON.stringify(input.preferences)}, ${JSON.stringify(output)}
    )
    RETURNING *
  `;
  return parseProposalRow(rows[0]);
}

export async function getAllProposals(limit = 50): Promise<Proposal[]> {
  const rows = await sql`SELECT * FROM proposals ORDER BY created_at DESC LIMIT ${limit}`;
  return rows.map(parseProposalRow);
}

export async function getProposalById(proposalId: string): Promise<Proposal | null> {
  const rows = await sql`SELECT * FROM proposals WHERE proposal_id = ${proposalId}`;
  return rows[0] ? parseProposalRow(rows[0]) : null;
}

// Neon returns JSONB as already-parsed JS objects
function parseProposalRow(row: Record<string, unknown>): Proposal {
  return {
    id: row.id as number,
    proposal_id: row.proposal_id as string,
    business_type: row.business_type as string,
    budget: row.budget as number,
    currency: row.currency as string,
    preferences: row.preferences as string[],
    output: row.output as ProposalOutput,
    created_at: row.created_at as string,
  };
}