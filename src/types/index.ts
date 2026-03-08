// ============================================
// Rayeva AI Systems — Shared TypeScript Types
// ============================================

// --- Module 1: Category & Tag Generator ---

export interface CategoryInput {
  name: string;
  description: string;
  material?: string;
}

export interface CategoryOutput {
  category: string;
  sub_category: string;
  seo_tags: string[];
  sustainability_filters: string[];
  confidence_score: number;
}

export interface Product {
  id?: number;
  name: string;
  description: string;
  material?: string;
  category: string;
  sub_category: string;
  seo_tags: string[];
  sustainability_filters: string[];
  confidence_score: number;
  created_at?: string;
}

// --- Module 2: B2B Proposal Generator ---

export interface ProposalInput {
  business_type: string;
  budget: number;
  currency?: string;
  preferences: string[];
  additional_notes?: string;
}

export interface ProposalProduct {
  name: string;
  quantity: number;
  unit_price: number;
  cost: number;
  category: string;
  sustainability_attributes: string[];
}

export interface ProposalOutput {
  proposal_id: string;
  business_type: string;
  products: ProposalProduct[];
  total_cost: number;
  currency: string;
  impact_summary: string;
  plastic_items_replaced: number;
  co2_avoided_kg: number;
  validity_days: number;
  generated_at: string;
}

export interface Proposal {
  id?: number;
  proposal_id: string;
  business_type: string;
  budget: number;
  currency: string;
  preferences: string[];
  output: ProposalOutput;
  created_at?: string;
}

// --- AI Log ---

export interface AILog {
  id?: number;
  module: "categorize" | "proposal" | "impact" | "support";
  prompt: string;
  response: string;
  model: string;
  tokens_used?: number;
  latency_ms?: number;
  success: boolean;
  error_message?: string;
  created_at?: string;
}

// --- API Response Wrappers ---

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: {
    latency_ms: number;
    model: string;
    tokens_used?: number;
  };
}

export interface ApiError {
  success: false;
  error: string;
  code: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// --- Dashboard Stats ---

export interface DashboardStats {
  total_products: number;
  total_proposals: number;
  total_ai_calls: number;
  success_rate: number;
  avg_latency_ms: number;
  recent_logs: AILog[];
}

// --- Predefined Options ---

export const PRODUCT_CATEGORIES = [
  "Food Packaging",
  "Eco Tableware",
  "Office Supplies",
  "Personal Care",
  "Home & Living",
  "Apparel & Accessories",
  "Cleaning Products",
  "Stationery",
] as const;

export const SUSTAINABILITY_FILTERS = [
  "plastic-free",
  "compostable",
  "biodegradable",
  "recycled",
  "vegan",
  "organic",
  "locally-sourced",
  "zero-waste",
  "upcycled",
  "fair-trade",
] as const;

export const BUSINESS_TYPES = [
  "Hotel",
  "Restaurant",
  "Corporate Office",
  "Retail Store",
  "Event Management",
  "School / University",
  "Healthcare Facility",
  "Airline",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export type SustainabilityFilter = (typeof SUSTAINABILITY_FILTERS)[number];
export type BusinessType = (typeof BUSINESS_TYPES)[number];
