import type { Config } from "tailwindcss";

// Tokens do design system padronizado (referência "Sugestão de Telas").
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#F1F5F9",
        surface: "#FFFFFF",
        ink: "#1E293B",
        muted: "#64748B",
        line: "#E2E8F0",
        primary: { DEFAULT: "#2563EB", hover: "#1D4ED8", soft: "#DBEAFE" },
      },
      borderRadius: { card: "11px" },
      boxShadow: { card: "0 1px 2px rgba(15,23,42,.05)" },
    },
  },
  plugins: [],
} satisfies Config;
