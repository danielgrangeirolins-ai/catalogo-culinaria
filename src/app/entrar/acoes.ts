"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_SESSAO, DURACAO_SESSAO_SEG, criarSessao } from "@/lib/sessao";
import { conferirSenha } from "@/lib/senha";

export type EstadoLogin = { erro?: string; usuario?: string };

// Limite de tentativas por IP (em memória: simples, mas já segura robôs de força bruta).
const MAX_TENTATIVAS = 5;
const JANELA_MS = 15 * 60 * 1000;
const tentativas = new Map<string, { qtd: number; desde: number }>();

function bloqueado(ip: string): boolean {
  const t = tentativas.get(ip);
  if (!t) return false;
  if (Date.now() - t.desde > JANELA_MS) {
    tentativas.delete(ip);
    return false;
  }
  return t.qtd >= MAX_TENTATIVAS;
}

function registrarFalha(ip: string) {
  const t = tentativas.get(ip);
  if (!t || Date.now() - t.desde > JANELA_MS) tentativas.set(ip, { qtd: 1, desde: Date.now() });
  else t.qtd++;
}

// Só deixa voltar para telas internas (evita usar o login para mandar a pessoa a outro site).
function destinoSeguro(volta: unknown): string {
  return volta === "/cozinha" ? "/cozinha" : "/painel";
}

export async function entrar(_anterior: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (bloqueado(ip)) return { erro: "Muitas tentativas. Espere 15 minutos e tente de novo." };

  const usuario = String(form.get("usuario") ?? "").trim().slice(0, 60);
  const senha = String(form.get("senha") ?? "").slice(0, 200);
  if (!usuario || !senha) return { erro: "Preencha usuário e senha.", usuario };

  const usuarioOk = usuario === process.env.PAINEL_USUARIO;
  const senhaOk = conferirSenha(senha, process.env.PAINEL_SENHA_HASH);
  if (!usuarioOk || !senhaOk) {
    registrarFalha(ip);
    // Mesma mensagem para usuário ou senha errados: não revela qual dos dois existe.
    return { erro: "Usuário ou senha incorretos.", usuario };
  }

  tentativas.delete(ip);
  (await cookies()).set(COOKIE_SESSAO, await criarSessao(usuario), {
    httpOnly: true, // JavaScript da página não consegue ler o cookie
    secure: process.env.NODE_ENV === "production", // só trafega em HTTPS
    sameSite: "lax",
    path: "/",
    maxAge: DURACAO_SESSAO_SEG,
  });
  redirect(destinoSeguro(form.get("volta")));
}

export async function sair() {
  (await cookies()).delete(COOKIE_SESSAO);
  redirect("/entrar");
}
