"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login } from "../actions";
import { Card } from "@/components/ui";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <Card className="p-7">
      <h1 className="text-lg font-semibold">Entrar</h1>
      <p className="text-muted text-xs mt-1 mb-5">Acesse com seu e-mail institucional.</p>
      <form action={action} className="flex flex-col gap-3">
        <Field label="E-mail" name="email" type="email" placeholder="nome@instituicao.gov.br" />
        <Field label="Senha" name="senha" type="password" placeholder="Sua senha" />
        {state.error && <p className="text-red-700 text-xs">{state.error}</p>}
        <button
          disabled={pending}
          className="mt-2 bg-primary hover:bg-primary-hover text-white rounded-lg py-2.5 text-[13px] font-semibold disabled:opacity-60"
        >
          {pending ? "Entrando..." : "Entrar"}
        </button>
      </form>
      <p className="text-xs text-muted mt-5 text-center">
        Não tem acesso? <Link href="/cadastro" className="text-primary font-semibold">Solicitar cadastro</Link>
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
