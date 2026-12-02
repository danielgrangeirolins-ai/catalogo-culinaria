/* eslint-disable @next/next/no-img-element */
import { MapPin, Phone } from "lucide-react";
import { LOJA } from "@/lib/produtos";

function IconeInstagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

/** Topo do catálogo: logo, nome da loja, cidade e contatos. */
export function Cabecalho() {
  return (
    <header className="relative overflow-hidden bg-verde-800 text-creme-50">
      {/* brilho dourado sutil no fundo */}
      <div className="pointer-events-none absolute -top-24 right-[-4rem] size-64 rounded-full bg-dourado-500/20 blur-3xl" />
      <div className="relative mx-auto max-w-3xl px-5 pt-7 pb-6">
        <div className="flex items-center gap-4">
          <img
            src="/logo.png"
            alt={LOJA.nome}
            className="size-20 shrink-0 rounded-full border-2 border-dourado-500/60 object-cover shadow-lg sm:size-24"
          />
          <div className="min-w-0">
            <h1 className="font-serif text-2xl leading-tight font-bold text-dourado-400 sm:text-3xl">{LOJA.nome}</h1>
            <p className="mt-0.5 text-sm text-creme-100/90">{LOJA.tagline}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-creme-100/70">
              <MapPin className="size-3.5" /> {LOJA.cidade}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <a href={LOJA.instagram} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15">
            <IconeInstagram className="size-4" /> {LOJA.instagramArroba}
          </a>
          <a href={`https://wa.me/${LOJA.whatsapp}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15">
            <Phone className="size-4" /> WhatsApp
          </a>
        </div>
      </div>
    </header>
  );
}
