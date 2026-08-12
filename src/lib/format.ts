export function dataBR(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d.length === 10 ? d + "T00:00:00" : d) : d;
  return isNaN(dt.getTime()) ? "—" : dt.toLocaleDateString("pt-BR");
}
export function dataHoraBR(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  return isNaN(dt.getTime()) ? "—" : dt.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
export const dias = (n: number | null | undefined) => (n == null ? "—" : `${n}d`);
