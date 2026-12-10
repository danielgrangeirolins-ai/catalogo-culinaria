/* eslint-disable @next/next/no-img-element */
"use client";

import { Minus, Plus } from "lucide-react";
import { formatarPreco } from "@/lib/formato";
import type { Produto } from "@/lib/produtos";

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
  const noCarrinho = quantidade > 0;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-card border bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-grafite/10 ${
        noCarrinho ? "border-laranja ring-2 ring-laranja/20" : "border-grafite/8"
      }`}
    >
      <div className="relative aspect-square overflow-hidden bg-nevoa">
        <img
          src={produto.imagem}
          alt={produto.nome}
          loading="lazy"
          className={`size-full object-cover transition duration-500 ${indisponivel ? "grayscale" : "group-hover:scale-105"}`}
        />
        {noCarrinho && (
          <span className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-laranja font-display text-sm font-bold text-grafite shadow">
            {quantidade}
          </span>
        )}
        {indisponivel && (
          <div className="absolute inset-0 flex items-center justify-center bg-grafite/60">
            <span className="badge bg-alerta px-3 py-1 text-xs text-white uppercase">Esgotado</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="font-display text-sm leading-snug font-semibold sm:text-[15px]">{produto.nome}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-grafite/55">{produto.descricao}</p>

        <div className="mt-auto pt-3">
          <p className="preco text-lg">{formatarPreco(produto.preco)}</p>

          {indisponivel ? (
            <p className="mt-2 text-xs text-grafite/40">Indisponível no momento</p>
          ) : !noCarrinho ? (
            <button onClick={onAdicionar} className="btn-primario mt-2 w-full py-2.5">
              <Plus className="size-4" /> Adicionar
            </button>
          ) : (
            <div className="mt-2 flex items-center justify-between rounded-botao bg-grafite p-1 text-white">
              <button onClick={onMenos} aria-label="Diminuir" className="rounded-[9px] p-1.5 hover:bg-white/10">
                <Minus className="size-4" />
              </button>
              <span className="preco text-sm">{quantidade}</span>
              <button onClick={onAdicionar} aria-label="Aumentar" className="rounded-[9px] bg-laranja p-1.5 text-grafite hover:bg-laranja-escuro">
                <Plus className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
