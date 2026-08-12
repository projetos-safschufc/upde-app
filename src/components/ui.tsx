import Link from "next/link";
import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-surface border border-line rounded-card shadow-card ${className}`}>{children}</div>;
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <div className="text-[13.5px] font-semibold px-[18px] py-[15px] border-b border-line/60">{children}</div>;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-[21px] font-semibold">{title}</h1>
        {subtitle && <p className="text-muted text-xs mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

type BtnProps = { children: ReactNode; href?: string; variant?: "primary" | "ghost"; type?: "submit" | "button" };
export function Button({ children, href, variant = "primary", type = "button" }: BtnProps) {
  const base = "inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-[12.5px] font-semibold border";
  const styles = variant === "primary"
    ? "bg-primary hover:bg-primary-hover text-white border-transparent"
    : "bg-surface text-ink border-line hover:bg-slate-50";
  if (href) return <Link href={href} className={`${base} ${styles}`}>{children}</Link>;
  return <button type={type} className={`${base} ${styles}`}>{children}</button>;
}

const badgeStyles: Record<string, string> = {
  andamento: "bg-amber-100 text-amber-800",
  concluido: "bg-green-100 text-green-800",
  atraso: "bg-red-100 text-red-800",
  info: "bg-primary-soft text-primary",
  neutro: "bg-slate-100 text-muted",
};
export function Badge({ kind = "neutro", children }: { kind?: string; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ${badgeStyles[kind] ?? badgeStyles.neutro}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-90" />
      {children}
    </span>
  );
}

export function StatCard({ label, value, icon, tone = "info" }: { label: string; value: string; icon: ReactNode; tone?: string }) {
  const tones: Record<string, string> = {
    info: "bg-primary-soft text-primary",
    andamento: "bg-amber-100 text-amber-800",
    concluido: "bg-green-100 text-green-800",
    atraso: "bg-red-100 text-red-800",
  };
  return (
    <Card className="flex items-start justify-between p-[17px]">
      <div>
        <div className="text-muted text-[11.5px] font-medium">{label}</div>
        <div className="text-[27px] font-bold mt-1.5">{value}</div>
      </div>
      <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${tones[tone]}`}>{icon}</div>
    </Card>
  );
}

export function TH({ children }: { children: ReactNode }) {
  return <th className="text-left text-[10.5px] uppercase tracking-wide font-semibold text-muted px-[18px] py-[11px] bg-slate-50 border-b border-line">{children}</th>;
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return <tr><td colSpan={colSpan} className="px-[18px] py-10 text-center text-muted text-sm">{children}</td></tr>;
}

export function AcessoRestrito({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <Card className="p-8 text-muted text-sm">Acesso restrito ao seu perfil.</Card>
    </>
  );
}
