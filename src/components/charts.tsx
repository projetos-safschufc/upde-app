"use client";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from "recharts";

type Ponto = { nome: string; valor: number };

const PALETA = ["#2563EB", "#0D9488", "#D97706", "#DC2626", "#7C3AED", "#0EA5E9"];

export function GraficoBarras({ dados, cor = "#2563EB" }: { dados: Ponto[]; cor?: string }) {
  if (dados.length === 0) return <Vazio />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={dados} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <XAxis dataKey="nome" tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} axisLine={{ stroke: "#E2E8F0" }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: "#F1F5F9" }} contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 12 }} />
        <Bar dataKey="valor" radius={[6, 6, 0, 0]} fill={cor} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function GraficoPizza({ dados }: { dados: Ponto[] }) {
  if (dados.length === 0 || dados.every((d) => d.valor === 0)) return <Vazio />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={dados} dataKey="valor" nameKey="nome" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2}>
          {dados.map((_, i) => <Cell key={i} fill={PALETA[i % PALETA.length]} />)}
        </Pie>
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

function Vazio() {
  return <div className="h-[260px] flex items-center justify-center text-muted text-sm">Sem dados para exibir.</div>;
}
