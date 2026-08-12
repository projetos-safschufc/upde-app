"use client";
import { useActionState } from "react";
import { registrarTramitacao, vincularItem } from "@/app/(app)/processos/actions";

type Opt = { id: number; label: string };

function Sel({ name, label, options, required }: { name: string; label: string; options: Opt[]; required?: boolean }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] text-muted font-medium">{label}{required && " *"}</span>
      <select name={name} required={required} defaultValue="" className="border border-line rounded-lg px-3 py-2.5 text-[13px] outline-none focus:border-primary bg-surface">
        <option value="">Selecione...</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function TramitacaoForm({ processoId, setores, fases }: { processoId: number; setores: Opt[]; fases: Opt[] }) {
  const [state, dispatch, pending] = useActionState(registrarTramitacao, {} as { error?: string });
  return (
    <form action={dispatch} className="flex flex-col gap-3 p-[18px]">
      <input type="hidden" name="processoId" value={processoId} />
      <div className="grid grid-cols-2 gap-3">
        <Sel name="setorDestinoId" label="Setor de destino" required options={setores} />
        <Sel name="faseId" label="Fase" options={fases} />
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[11px] text-muted font-medium">Atividade executada *</span>
        <textarea name="atividade" required rows={2} className="border border-line rounded-lg px-3 py-2.5 text-[13px] outline-none focus:border-primary" />
      </label>
      {state.error && <p className="text-red-700 text-xs">{state.error}</p>}
      <button disabled={pending} className="self-start bg-primary hover:bg-primary-hover text-white rounded-lg px-4 py-2.5 text-[12.5px] font-semibold disabled:opacity-60">
        {pending ? "Registrando..." : "Registrar tramitação"}
      </button>
    </form>
  );
}

export function AddItemForm({ processoId, itens }: { processoId: number; itens: Opt[] }) {
  const [state, dispatch, pending] = useActionState(vincularItem, {} as { error?: string });
  return (
    <form action={dispatch} className="flex items-end gap-3 p-[18px] border-t border-line/60">
      <input type="hidden" name="processoId" value={processoId} />
      <div className="flex-1"><Sel name="itemId" label="Vincular item" required options={itens} /></div>
      <label className="flex flex-col gap-1.5 w-32">
        <span className="text-[11px] text-muted font-medium">Quantidade</span>
        <input name="quantidade" type="number" step="0.01" className="border border-line rounded-lg px-3 py-2.5 text-[13px] outline-none focus:border-primary" />
      </label>
      <button disabled={pending} className="bg-primary hover:bg-primary-hover text-white rounded-lg px-4 py-2.5 text-[12.5px] font-semibold disabled:opacity-60 whitespace-nowrap">Vincular</button>
      {state.error && <p className="text-red-700 text-xs w-full">{state.error}</p>}
    </form>
  );
}
