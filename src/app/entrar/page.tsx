import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { LogoTobrocado } from "@/components/LogoTobrocado";
import { LOJA } from "@/lib/produtos";
import { FormLogin } from "./FormLogin";

export const metadata: Metadata = { title: "Entrar · Equipe", robots: { index: false, follow: false } };

export default async function Entrar({ searchParams }: { searchParams: Promise<{ volta?: string }> }) {
  const { volta } = await searchParams;
  const destino = volta === "/cozinha" ? "/cozinha" : "/painel";

  return (
    <main className="padrao-pontos flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <LogoTobrocado tamanho="md" subtitulo />
        </div>

        <div className="rounded-card bg-white p-6 shadow-xl">
          <h1 className="font-display text-2xl font-bold text-grafite">Área da equipe</h1>
          <p className="mb-5 mt-1 text-sm text-grafite/60">
            {LOJA.nome} · {destino === "/cozinha" ? "Cozinha" : "Dashboard"}
          </p>
          <FormLogin volta={destino} />
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-white/50">
          <ShieldCheck className="size-3.5" /> Acesso restrito. Cliente?{" "}
          <Link href="/" className="font-semibold text-mostarda hover:underline">
            Ver cardápio
          </Link>
        </p>
      </div>
    </main>
  );
}
