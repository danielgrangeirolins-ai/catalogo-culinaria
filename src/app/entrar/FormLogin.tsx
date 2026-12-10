"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock, User } from "lucide-react";
import { entrar, type EstadoLogin } from "./acoes";

export function FormLogin({ volta }: { volta: string }) {
  const [estado, acao, enviando] = useActionState<EstadoLogin, FormData>(entrar, {});
  const [verSenha, setVerSenha] = useState(false);

  return (
    <form action={acao} className="space-y-4">
      <input type="hidden" name="volta" value={volta} />

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-grafite">Usuário</span>
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-grafite/40" />
          <input
            name="usuario"
            defaultValue={estado.usuario}
            key={estado.usuario ?? ""}
            autoComplete="username"
            autoFocus
            required
            maxLength={60}
            className="campo pl-9"
            placeholder="seu usuário"
          />
        </div>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-grafite">Senha</span>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-grafite/40" />
          <input
            name="senha"
            type={verSenha ? "text" : "password"}
            autoComplete="current-password"
            required
            maxLength={200}
            className="campo px-9"
            placeholder="••••••••••"
          />
          <button
            type="button"
            onClick={() => setVerSenha((v) => !v)}
            aria-label={verSenha ? "Esconder senha" : "Mostrar senha"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-badge p-1.5 text-grafite/50 hover:bg-nevoa"
          >
            {verSenha ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </label>

      {estado.erro && (
        <p role="alert" className="rounded-botao bg-alerta/10 px-3 py-2 text-sm font-medium text-alerta">
          {estado.erro}
        </p>
      )}

      <button type="submit" disabled={enviando} className="btn btn-primario w-full disabled:opacity-60">
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
