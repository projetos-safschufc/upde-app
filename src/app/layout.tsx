import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Processos de Aquisição — CHUFC",
  description: "Sistema de Controle e Acompanhamento de Processos de Aquisição",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
