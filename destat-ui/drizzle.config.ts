import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// DATABASE_URL can live in .env.local or .env
config({ path: ".env.local" });
config();

export default defineConfig({
  out: "./db/migration",
  schema: "./app/features/*/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
