/* eslint-disable @next/next/no-img-element */
import { Clock, MapPin, MessageCircle, ShoppingBag } from "lucide-react";
import { LOJA } from "@/lib/produtos";
import { LogoTobrocado } from "./LogoTobrocado";

function IconeInstagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function Cabecalho() {
  return (
    <header className="padrao-pontos text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-4">
        <LogoTobrocado tamanho="sm" />
        <span className="badge bg-sucesso text-white">
          <span className="size-1.5 rounded-full bg-white" /> Aceitando pedidos
        </span>
      </div>

      <div className="mx-auto max-w-5xl px-5 pt-7 pb-8">
        <div className="flex items-center gap-4 sm:gap-6">
          <img
            src="/logo.png"
            alt={LOJA.nome}
            className="size-20 shrink-0 rounded-card bg-white object-cover ring-4 ring-white/10 sm:size-28"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-mostarda uppercase">Cardápio da loja</p>
            <h1 className="font-display text-2xl leading-tight font-extrabold sm:text-4xl">{LOJA.nome}</h1>
            <p className="mt-1 text-sm text-white/70">{LOJA.tagline}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-badge bg-white/10 px-2.5 py-1.5 text-white/85">
            <MapPin className="size-3.5 text-laranja" /> {LOJA.cidade}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-badge bg-white/10 px-2.5 py-1.5 text-white/85">
            <ShoppingBag className="size-3.5 text-laranja" /> Retirada na loja
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-badge bg-white/10 px-2.5 py-1.5 text-white/85">
            <Clock className="size-3.5 text-laranja" /> Congelados para fritar
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`https://wa.me/${LOJA.whatsapp}`} target="_blank" rel="noopener noreferrer"
            className="btn bg-sucesso px-3.5 py-2 text-xs text-white hover:brightness-110">
            <MessageCircle className="size-4" /> WhatsApp
          </a>
          <a href={LOJA.instagram} target="_blank" rel="noopener noreferrer"
            className="btn bg-roxo px-3.5 py-2 text-xs text-white hover:brightness-110">
            <IconeInstagram className="size-4" /> {LOJA.instagramArroba}
          </a>
        </div>
      </div>
    </header>
  );
}
