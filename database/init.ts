// ============================================
// Rayeva — One-time Neon DB schema initializer
// ============================================
// Run with: npx tsx database/init.ts
// Only needed once per Neon project (tables use CREATE IF NOT EXISTS).

import "dotenv/config";
import { initSchema } from "../src/lib/db";

initSchema()
  .then(() => {
    console.log("Database ready.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Schema init failed:", err);
    process.exit(1);
  });
