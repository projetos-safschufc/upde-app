import { defineConfig } from "drizzle-kit";

// A criação do banco (tabelas, triggers, funções, views) é feita pela migration
// SQL em drizzle/0000_init.sql — fonte da verdade para objetos que o Drizzle
// não expressa. Este config habilita drizzle-kit para introspecção e evolução.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  schemaFilter: ["upde_proc"],
  dbCredentials: { url: process.env.DATABASE_URL! },
});
