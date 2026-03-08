// ============================================
// Rayeva — AI Service (Google Gemini)
// ============================================

import { GoogleGenerativeAI, ResponseSchema } from "@google/generative-ai";
import { sql } from "./db";
import type { AILog } from "@/types";

if (!process.env.GEMINI_API_KEY) {
  throw new Error(
    "Missing GEMINI_API_KEY environment variable. See .env.example.\n" +
    "Get a free key at https://aistudio.google.com/app/apikey"
  );
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const MODEL_NAME = "gemini-2.5-flash";

export interface AICallOptions {
  module: AILog["module"];
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  // Use ResponseSchema instead of Schema
  responseSchema?: ResponseSchema; 
}

export interface AICallResult {
  raw: string;
  latencyMs: number;
  tokensUsed?: number;
}

/**
 * Core AI call with automatic prompt/response logging to Neon DB.
 */
export async function callAI(options: AICallOptions): Promise<AICallResult> {
  const { module, systemPrompt, userPrompt, maxTokens = 1500, responseSchema } = options;
  const startTime = Date.now();

  try {
    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      systemInstruction: systemPrompt,
      generationConfig: {
        maxOutputTokens: maxTokens,
        // Enforce JSON mode
        responseMimeType: "application/json",
        // Force the AI to adhere perfectly to your Zod requirements
        ...(responseSchema && { responseSchema }), 
      },
    });

    const result = await model.generateContent(userPrompt);
    const response = result.response;
    const raw = response.text();
    const latencyMs = Date.now() - startTime;
    const tokensUsed = response.usageMetadata?.totalTokenCount;

    logAICall({
      module,
      prompt: `SYSTEM:\n${systemPrompt}\n\nUSER:\n${userPrompt}`,
      response: raw,
      model: MODEL_NAME,
      tokensUsed,
      latencyMs,
      success: true,
    }).catch((err) => console.error("[Rayeva] Log write failed:", err));

    return { raw, latencyMs, tokensUsed };
  } catch (error) {
    const latencyMs = Date.now() - startTime;
    const errorMessage =
      error instanceof Error ? error.message : "Unknown Gemini error";

    logAICall({
      module,
      prompt: `SYSTEM:\n${systemPrompt}\n\nUSER:\n${userPrompt}`,
      response: "",
      model: MODEL_NAME,
      latencyMs,
      success: false,
      errorMessage,
    }).catch(() => {});

    throw new Error(`Gemini API call failed: ${errorMessage}`);
  }
}

export function parseAIJson<T>(raw: string): T {
  const cleaned = raw
    .replace(/\s*```\s*$/m, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error(
      `Gemini returned invalid JSON. Raw output:\n${raw.slice(0, 300)}`
    );
  }
}

async function logAICall(params: {
  module: AILog["module"];
  prompt: string;
  response: string;
  model: string;
  tokensUsed?: number;
  latencyMs: number;
  success: boolean;
  errorMessage?: string;
}): Promise<void> {
  await sql`
    INSERT INTO ai_logs
      (module, prompt, response, model, tokens_used, latency_ms, success, error_message)
    VALUES
      (${params.module}, ${params.prompt}, ${params.response}, ${params.model},
       ${params.tokensUsed ?? null}, ${params.latencyMs}, ${params.success},
       ${params.errorMessage ?? null})
  `;
}

