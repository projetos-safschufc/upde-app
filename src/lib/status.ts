// Deriva o status de exibição de um processo a partir das colunas do banco.
// Ajuste estas regras conforme a definição de negócio de vocês.

export type StatusKind = "andamento" | "concluido" | "atraso" | "neutro";

export type ProcessoStatusFonte = {
  fracassado: boolean;
  dataFinal: string | null;
  dataAbertura: string;
  prazoDias: number | null;
};

export function statusProcesso(p: ProcessoStatusFonte): { kind: StatusKind; label: string } {
  if (p.fracassado) return { kind: "atraso", label: "Fracassado" };
  if (p.dataFinal) return { kind: "concluido", label: "Concluído" };
  if (p.prazoDias != null) {
    const limite = new Date(p.dataAbertura);
    limite.setDate(limite.getDate() + p.prazoDias);
    if (limite < new Date()) return { kind: "atraso", label: "Em atraso" };
  }
  return { kind: "andamento", label: "Em andamento" };
}
