"use client";
import { useActionState } from "react";
import Link from "next/link";
import { cadastro } from "../actions";
import { Card } from "@/components/ui";

export default function CadastroPage() {
  const [state, action, pending] = useActionState(cadastro, {});
  return (
    <Card className="p-7">
      <h1 className="text-lg font-semibold">Solicitar cadastro</h1>
      <p className="text-muted text-xs mt-1 mb-5">
        Seu acesso será liberado após aprovação do administrador.
      </p>
      <form action={action} className="flex flex-col gap-3">
        <Field label="Nome completo" name="nome" type="text" placeholder="Seu nome" />
        <Field label="E-mail" name="email" type="email" placeholder="nome@instituicao.gov.br" />
        <Field label="Senha" name="senha" type="password" placeholder="Mínimo de 8 caracteres" />
        {state.error && <p className="text-red-700 text-xs">{state.error}</p>}
        <button
          disabled={pending}
          className="mt-2 bg-primary hover:bg-primary-hover text-white rounded-lg py-2.5 text-[13px] font-semibold disabled:opacity-60"
        >
          {pending ? "Enviando..." : "Solicitar cadastro"}
        </button>
      </form>
      <p className="text-xs text-muted mt-5 text-center">
        Já tem acesso? <Link href="/login" className="text-primary font-semibold">Entrar</Link>
      </p>
    </Card>
  );
}

function Field({ label, name, type, placeholder }: { label: string; name: string; type: string; placeholder: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] text-muted font-medium">{label}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        className="border border-line rounded-lg px-3 py-2.5 text-[13px] outline-none focus:border-primary"
      />
    </label>
  );
}
