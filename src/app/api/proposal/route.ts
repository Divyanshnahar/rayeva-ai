// ============================================
// Rayeva — POST /api/proposal
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { generateProposal, getAllProposals } from "@/lib/proposalService";
import type { ApiResponse, ProposalOutput } from "@/types";

// Allow this route to run for up to 60 seconds to accommodate AI generation
// Note: If you are on Vercel Hobby, the maximum is 60. On Pro, it can go up to 300.
export const maxDuration = 60; 

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { business_type, budget, currency, preferences, additional_notes } = body;

    if (!business_type || typeof business_type !== "string") {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "business_type is required.", code: "MISSING_BUSINESS_TYPE" },
        { status: 400 }
      );
    }
    if (!budget || typeof budget !== "number" || budget <= 0) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "budget must be a positive number.", code: "INVALID_BUDGET" },
        { status: 400 }
      );
    }
    if (!preferences || !Array.isArray(preferences) || preferences.length === 0) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "At least one preference is required.", code: "MISSING_PREFERENCES" },
        { status: 400 }
      );
    }

    const { output, proposal, latencyMs, tokensUsed } = await generateProposal({
      business_type, budget, currency: currency || "INR", preferences, additional_notes,
    });

    return NextResponse.json<ApiResponse<{ output: ProposalOutput; proposal_id: string }>>({
      success: true,
      data: { output, proposal_id: proposal.proposal_id },
      // Note: Make sure the model string matches the one you are actually using in your aiService
      meta: { latency_ms: latencyMs, model: "gemini-1.5-flash", tokens_used: tokensUsed }, 
    });
  } catch (error) {
    let message = error instanceof Error ? error.message : "Unexpected server error.";
    console.error("[/api/proposal]", error);

    // detect common AI JSON/validation issues and give a clearer prompt to retry
    if (
      message.includes("parse failure") ||
      message.includes("invalid JSON") ||
      message.includes("validation")
    ) {
      message =
        "AI returned an incomplete response. Please try again (the model may have cut off mid-output).";
    }

    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: message, code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const limitParam = req.nextUrl.searchParams.get("limit");
  const limit = Math.min(parseInt(limitParam || "50"), 200);
  const proposals = await getAllProposals(limit);
  return NextResponse.json({ success: true, data: proposals });
}