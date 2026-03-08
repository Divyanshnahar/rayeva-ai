// ============================================
// Rayeva — POST /api/categorize
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { categorizeProduct, getAllProducts } from "@/lib/categoryService";
import type { ApiResponse, CategoryOutput } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, description, material } = body;

    if (!name || typeof name !== "string") {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "Product name is required.", code: "MISSING_NAME" },
        { status: 400 }
      );
    }
    if (!description || typeof description !== "string") {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "Product description is required.", code: "MISSING_DESCRIPTION" },
        { status: 400 }
      );
    }

    const { output, product, latencyMs, tokensUsed } = await categorizeProduct({
      name: name.trim(),
      description: description.trim(),
      material: material?.trim(),
    });

    return NextResponse.json<ApiResponse<{ output: CategoryOutput; product_id: number }>>({
      success: true,
      data: { output, product_id: product.id! },
      meta: { latency_ms: latencyMs, model: "gemini-1.5-flash", tokens_used: tokensUsed },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    console.error("[/api/categorize]", error);
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: message, code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const limitParam = req.nextUrl.searchParams.get("limit");
  const limit = Math.min(parseInt(limitParam || "50"), 200);
  const products = await getAllProducts(limit);
  return NextResponse.json({ success: true, data: products });
}
