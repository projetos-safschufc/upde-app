"use client";
import { useActionState } from "react";

type Opt = { value: string | number; label: string };
export type Campo = {
  name: string;
  label?: string;
  tipo?: "text" | "number" | "select" | "textarea" | "date" | "hidden";
  required?: boolean;
  options?: Opt[];
  placeholder?: string;
  defaultValue?: string | number | null;
  col?: 1 | 2;
};
type State = { error?: string };
type Acao = (prev: State, fd: FormData) => Promise<State>;

export function FormularioCadastro({
  acao, campos, enviarLabel = "Salvar",
}: { acao: Acao; campos: Campo[]; enviarLabel?: string }) {
  const [state, dispatch, pending] = useActionState<State, FormData>(acao, {});
  return (
    <form action={dispatch} className="grid grid-cols-2 gap-4">
      {campos.map((c) =>
        c.tipo === "hidden"
          ? <input key={c.name} type="hidden" name={c.name} defaultValue={c.defaultValue ?? ""} />
          : <CampoInput key={c.name} c={c} />
      )}
      {state.error && <p className="col-span-2 text-red-700 text-xs">{state.error}</p>}
      <div className="col-span-2">
        <button
          disabled={pending}
          className="bg-primary hover:bg-primary-hover text-white rounded-lg px-4 py-2.5 text-[12.5px] font-semibold disabled:opacity-60"
        >
          {pending ? "Salvando..." : enviarLabel}
        </button>
      </div>
    </form>
  );
}

function CampoInput({ c }: { c: Campo }) {
  const span = c.col === 2 ? "col-span-2" : "col-span-1";
  const base = "border border-line rounded-lg px-3 py-2.5 text-[13px] outline-none focus:border-primary bg-surface";
  return (
    <label className={`flex flex-col gap-1.5 ${span}`}>
      <span className="text-[11px] text-muted font-medium">{c.label}{c.required && " *"}</span>
      {c.tipo === "select" ? (
        <select name={c.name} defaultValue={c.defaultValue ?? ""} required={c.required} className={base}>
          <option value="">Selecione...</option>
          {c.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : c.tipo === "textarea" ? (
        <textarea name={c.name} defaultValue={c.defaultValue ?? ""} required={c.required} placeholder={c.placeholder} rows={3} className={base} />
      ) : (
        <input
          name={c.name}
          type={c.tipo === "number" ? "number" : c.tipo === "date" ? "date" : "text"}
          defaultValue={c.defaultValue ?? ""}
          required={c.required}
          placeholder={c.placeholder}
          className={base}
        />
      )}
    </label>
  );
}
