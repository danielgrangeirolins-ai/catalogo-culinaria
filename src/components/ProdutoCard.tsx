/* eslint-disable @next/next/no-img-element */
"use client";

import { Minus, Plus, Star } from "lucide-react";
import { formatarPreco } from "@/lib/formato";
import type { Produto } from "@/lib/produtos";

/** Card de um produto: foto, nome, preço e botão Adicionar / seletor de quantidade. */
export function ProdutoCard({
  produto,
  quantidade,
  onAdicionar,
  onMenos,
}: {
  produto: Produto;
  quantidade: number;
  onAdicionar: () => void;
  onMenos: () => void;
}) {
  const indisponivel = !produto.disponivel;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
      <div className="relative aspect-square overflow-hidden bg-creme-100">
        <img
          src={produto.imagem}
          alt={produto.nome}
          loading="lazy"
          className={`size-full object-cover transition duration-500 ${indisponivel ? "grayscale" : "hover:scale-105"}`}
        />
        {produto.destaque && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-vermelho-600 px-2.5 py-1 text-[11px] font-bold text-white shadow">
            <Star className="size-3" /> Combo
          </span>
        )}
        {indisponivel && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white uppercase">Esgotado</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="text-sm leading-snug font-bold text-verde-900">{produto.nome}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-black/55">{produto.descricao}</p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-serif text-lg font-bold text-verde-800">{formatarPreco(produto.preco)}</span>

          {indisponivel ? (
            <span className="text-xs text-black/40">Indisponível</span>
          ) : quantidade === 0 ? (
            <button onClick={onAdicionar} className="btn-ouro px-3 py-2 text-xs">
              <Plus className="size-4" /> Adicionar
            </button>
          ) : (
            <div className="flex items-center gap-1 rounded-xl border border-dourado-500/60 bg-creme-50">
              <button onClick={onMenos} aria-label="Diminuir" className="p-2 text-verde-800 hover:text-vermelho-600">
                <Minus className="size-4" />
              </button>
              <span className="min-w-6 text-center text-sm font-bold text-verde-900">{quantidade}</span>
              <button onClick={onAdicionar} aria-label="Aumentar" className="p-2 text-verde-800 hover:text-verde-600">
                <Plus className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
